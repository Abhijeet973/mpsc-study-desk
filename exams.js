const EXAM_PROFILE = { count: 100, minutes: 60, penalty: 0.25 };
const chapterBank = new Map();
const questionIndex = new Map();

function distinctQuestions(questions) {
  const normalize = text => text.normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');
  const seen = new Set();
  return questions.filter(question => {
    const key = JSON.stringify([normalize(question.q), [question.a, ...question.wrong].map(normalize).sort()]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function loadQuestionBanks() {
  for (const subject of subjects) {
    for (const chapter of subject.chapters) {
      for (const question of chapter.qs) questionIndex.set(question.id, question);
      const rows = window.TEXTBOOK_QUESTIONS[chapter.id];
      if (!rows) continue;
      chapterBank.set(chapter.id, chapter.qs);
      chapter.qs = rows.map(([number, topic, difficulty, format, q, a, first, second, third, exp]) => ({
        id: `${chapter.id}-textbook-${number}`, chapter: chapter.id, subject: subject.id,
        topic, difficulty, format, q, a, wrong: [first, second, third], exp
      }));
      for (const question of chapter.qs) questionIndex.set(question.id, question);
    }
  }
}

function defaultProgress() {
  return {
    done: {}, scores: {}, saved: {}, missed: [], reading: {}, readingPages: {}, lastRead: null,
    preferences: { size: 18, theme: 'light', chapterView: 'continuous' }, questionBookmarks: {}, attempts: []
  };
}

function readProgress(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid progress');
  const next = defaultProgress();
  const records = { done: 'boolean', scores: 'number', saved: 'boolean', reading: 'number', readingPages: 'number', questionBookmarks: 'boolean' };
  for (const [field, type] of Object.entries(records)) {
    if (value[field] === undefined) continue;
    if (!value[field] || typeof value[field] !== 'object' || Array.isArray(value[field])) throw new Error('Invalid progress');
    next[field] = Object.fromEntries(Object.entries(value[field]).filter(([key, item]) =>
      /^[\w-]+$/.test(key) && typeof item === type && (type !== 'number' || Number.isFinite(item))));
  }
  next.missed = Array.isArray(value.missed) ? value.missed.filter(id => typeof id === 'string') : [];
  next.lastRead = typeof value.lastRead === 'string' ? value.lastRead : null;
  next.attempts = Array.isArray(value.attempts) ? value.attempts.filter(validAttempt) : [];
  if (readingSizes.includes(value.preferences?.size)) next.preferences.size = value.preferences.size;
  if (value.preferences?.theme === 'dark') next.preferences.theme = 'dark';
  if (value.preferences?.chapterView === 'pages') next.preferences.chapterView = 'pages';
  return next;
}

function validAttempt(attempt) {
  return attempt && typeof attempt.title === 'string' && typeof attempt.testId === 'string' &&
    Array.isArray(attempt.items) && attempt.items.every(row => Array.isArray(row) &&
      typeof row[0] === 'string' && (typeof row[1] === 'string' || row[1] === null)) &&
    Number.isFinite(attempt.date) && Number.isFinite(attempt.score) &&
    Number.isFinite(attempt.elapsed) && Number.isFinite(attempt.minutes);
}

function examSetup(sid = -1, idx = -1) {
  view = 'exam-setup';
  render(`<h1>Practice exams</h1>
    <section class="card"><h2>Group C timed mock</h2>
      <p>100 questions · 60 minutes · +1 correct · −0.25 incorrect · 0 skipped. Questions are sampled across the eight subject areas.</p>
      <button onclick="makeMock()">Start timed mock</button>
    </section>
    <form class="card section" onsubmit="launchCustom(event)">
      <h2>Custom practice</h2>
      <div class="exam-fields">
        <label>Subject <select id="exam-subject" onchange="setExamChapters()">
          <option value="-1">All subjects</option>
          ${subjects.map(subject => `<option value="${subject.id}" ${subject.id === sid ? 'selected' : ''}>${esc(subject.name)}</option>`).join('')}
        </select></label>
        <label>Chapter <select id="exam-chapter" onchange="setExamTopics()"></select></label>
        <label>Topic <select id="exam-topic"></select></label>
        <label>Difficulty <select id="exam-difficulty"><option value="">All levels</option><option>Easy</option><option>Intermediate</option><option>Difficult</option></select></label>
        <label>Questions <input id="exam-count" type="number" min="1" max="100" value="25" required></label>
        <label>Time limit (minutes) <input id="exam-minutes" type="number" min="0" max="240" value="0" required></label>
        <label>Mode <select id="exam-mode"><option value="test">Exam</option><option value="learn">Learning</option></select></label>
      </div>
      <p class="muted">Enter 0 for untimed practice. Topic and difficulty filters use questions with editorial metadata.</p>
      <p id="exam-setup-status" role="status"></p>
      <button type="submit">Start practice</button>
    </form>`);
  setExamChapters(idx);
}

function setExamChapters(idx = -1) {
  const subject = subjects[Number(document.querySelector('#exam-subject').value)];
  document.querySelector('#exam-chapter').innerHTML = '<option value="-1">All chapters</option>' +
    (subject?.chapters || []).map((chapter, index) => `<option value="${index}" ${index === idx ? 'selected' : ''}>${esc(window.TEXTBOOK[chapter.id]?.title || chapter.name)}</option>`).join('');
  setExamTopics();
}

function setExamTopics() {
  const subject = subjects[Number(document.querySelector('#exam-subject').value)];
  const chapter = subject?.chapters[Number(document.querySelector('#exam-chapter').value)];
  const select = document.querySelector('#exam-topic');
  const topics = window.TEXTBOOK_QUESTIONS[chapter?.id] ? window.TEXTBOOK[chapter.id].topics : [];
  select.innerHTML = '<option value="">All topics</option>' +
    topics.map(topic => `<option value="${topic.id}">${esc(topic.title)}</option>`).join('');
  select.disabled = select.options.length === 1;
}

function launchCustom(event) {
  event.preventDefault();
  const value = id => document.querySelector(`#exam-${id}`).value;
  const subject = subjects[Number(value('subject'))];
  const chapter = subject?.chapters[Number(value('chapter'))];
  const topic = value('topic');
  const difficulty = value('difficulty').toLowerCase();
  const pool = distinctQuestions((chapter?.qs || subject?.chapters.flatMap(item => item.qs) || all())
    .filter(q => (!topic || q.topic === topic) && (!difficulty || q.difficulty === difficulty)));
  if (!pool.length) {
    document.querySelector('#exam-setup-status').textContent = 'No questions match these filters. Choose another topic or difficulty.';
    return;
  }
  start(chapter?.name || subject?.name || 'Mixed practice', shuffle(pool).slice(0, Number(value('count'))),
    `custom-${chapter?.id || subject?.id || 'mixed'}`,
    { minutes: Number(value('minutes')), learning: value('mode') === 'learn' });
}

function start(title, qs, id, options = {}) {
  qs = distinctQuestions(qs);
  if (!qs.length) return;
  afterLeavingView();
  view = 'quiz';
  const now = Date.now();
  const minutes = options.minutes || 0;
  quiz = {
    title, id, minutes, learning: !!options.learning, i: 0, start: now,
    deadline: minutes ? now + minutes * 60000 : 0,
    qs: qs.map(question => ({ ...question, opts: shuffle([question.a, ...question.wrong]) })),
    answers: {}, marked: {}, submitted: false
  };
  showQuiz();
  if (minutes) examTimer = setInterval(updateExamTimer, 250);
}

let examTimer;
function afterLeavingView() {
  clearInterval(examTimer);
  examTimer = undefined;
}

function updateExamTimer() {
  if (view !== 'quiz' || !quiz?.deadline) return;
  const seconds = Math.max(0, Math.ceil((quiz.deadline - Date.now()) / 1000));
  document.querySelector('#exam-timer').textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  if (seconds === 0) finish(true);
}

function showQuiz() {
  const { i, qs, answers, marked, learning } = quiz;
  const question = qs[i];
  const answered = Object.keys(answers).length;
  const reveal = learning && answers[i] !== undefined;
  render(`<div class="row"><h1>${esc(quiz.title)}</h1>
      <span>${answered} / ${qs.length} answered</span>
      ${quiz.deadline ? '<strong id="exam-timer" role="timer"></strong>' : ''}
    </div>
    <section class="card">
      <div class="row"><span class="muted">Question ${i + 1} of ${qs.length} · ${learning ? 'Learning' : 'Exam'}</span>
        <button class="secondary" onclick="bookmarkQuestion()" aria-pressed="${!!state.questionBookmarks[question.id]}">${state.questionBookmarks[question.id] ? 'Remove bookmark' : 'Bookmark question'}</button>
      </div>
      <h2>${esc(question.q)}</h2>
      ${question.opts.map((option, index) => `<button class="choice exam-choice ${answers[i] === index ? 'selected' : ''}"
        aria-pressed="${answers[i] === index}" ${reveal ? 'disabled' : ''} onclick="answer(${index})">${'ABCD'[index]}. ${esc(option)}</button>`).join('')}
      ${reveal ? `<div class="callout"><b>${esc(question.a)}</b><p>${esc(question.exp)}</p></div>` : ''}
      <div class="export">
        <button class="secondary" ${i === 0 ? 'disabled' : ''} onclick="jump(${i - 1})">Previous</button>
        <button class="secondary" ${reveal ? 'disabled' : ''} onclick="clearAnswer()">Clear answer</button>
        <button class="secondary" onclick="markForReview()" aria-pressed="${!!marked[i]}">${marked[i] ? 'Unmark review' : 'Mark for review'}</button>
        ${i < qs.length - 1 ? `<button onclick="jump(${i + 1})">${answers[i] === undefined ? 'Skip' : 'Next'}</button>` : ''}
      </div>
    </section>
    <section class="card section"><h2>Question navigator</h2><div class="navnums">
      ${qs.map((_, index) => `<button class="${answers[index] !== undefined ? 'answered ' : ''}${index === i ? 'current ' : ''}${marked[index] ? 'marked' : ''}" aria-label="Question ${index + 1}${marked[index] ? ', marked for review' : ''}" onclick="jump(${index})">${index + 1}</button>`).join('')}
    </div><button onclick="finish()">Submit exam</button></section>`);
  updateExamTimer();
}

function answer(index) { quiz.answers[quiz.i] = index; showQuiz(); }
function clearAnswer() { delete quiz.answers[quiz.i]; showQuiz(); }
function jump(index) { quiz.i = index; showQuiz(); }
function markForReview() { quiz.marked[quiz.i] = !quiz.marked[quiz.i]; showQuiz(); }
function bookmarkQuestion() {
  const id = quiz.qs[quiz.i].id;
  state.questionBookmarks[id] = !state.questionBookmarks[id];
  save();
  showQuiz();
}

function grade(items) {
  let correct = 0;
  let wrong = 0;
  for (const [question, response] of items) {
    if (response === question.a) correct++;
    else if (response !== null) wrong++;
  }
  return {
    correct, wrong, skipped: items.length - correct - wrong,
    accuracy: correct + wrong ? Math.round(correct / (correct + wrong) * 100) : 0,
    score: correct - EXAM_PROFILE.penalty * wrong
  };
}

function finish(expired = false) {
  if (view !== 'quiz' || !quiz || quiz.submitted) return;
  quiz.submitted = true;
  afterLeavingView();
  const items = quiz.qs.map((question, i) => [question, question.opts[quiz.answers[i]] ?? null]);
  const result = grade(items);
  const missed = new Set(state.missed);
  for (const [question, response] of items) {
    if (response === question.a) missed.delete(question.id);
    else if (response !== null) missed.add(question.id);
  }
  state.missed = [...missed];
  state.scores[quiz.id] = Math.max(state.scores[quiz.id] ?? -Infinity, result.score);
  state.attempts.unshift({
    title: quiz.title, testId: quiz.id, date: Date.now(), elapsed: Math.round((Date.now() - quiz.start) / 1000),
    minutes: quiz.minutes, learning: quiz.learning, score: result.score,
    items: items.map(([q, response]) => [q.id, response])
  });
  save();
  showResult(0, expired);
}

function showResult(index, expired = false) {
  const attempt = state.attempts[index];
  const items = attempt.items.map(([id, response]) => [questionIndex.get(id), response]).filter(([q]) => q);
  const result = grade(items);
  view = 'result';
  render(`<h1>${esc(attempt.title)} · results</h1>
    <section class="card"><h2>${result.score.toFixed(2)} / ${items.length} marks</h2>
      ${expired ? '<p>Time expired. Your answers were submitted automatically.</p>' : ''}
      <p>${result.correct} correct · ${result.wrong} incorrect · ${result.skipped} skipped · ${result.accuracy}% accuracy · ${Math.floor(attempt.elapsed / 60)} min ${attempt.elapsed % 60} sec</p>
      <div class="export no-print"><button onclick="reattempt(${index})">Reattempt</button>
      <button class="secondary" onclick="print()">Print performance report</button></div>
    </section>
    <section class="textbook card section"><h2>Performance by subject</h2>${performanceTable(items, false)}
      <h2>Topics to revisit</h2>${performanceTable(items, true)}</section>
    <section class="card section"><h2>Answer explanations</h2>
      ${items.map(([question, response], i) => `<article class="review"><h3>${i + 1}. ${esc(question.q)}</h3>
        <p>Your answer · ${esc(response ?? 'Skipped')}<br><b>Correct answer · ${esc(question.a)}</b></p>
        <p>${esc(question.exp)}</p></article>`).join('')}</section>`);
}

function performanceTable(items, weakOnly) {
  const groups = new Map();
  for (const item of items) {
    const [question] = item;
    const subject = subjects[Number(question.chapter.split('-')[0])];
    const chapter = subject.chapters.find(ch => ch.id === question.chapter);
    const topic = window.TEXTBOOK[question.chapter]?.topics.find(t => t.id === question.topic)?.title;
    const name = weakOnly ? (topic || chapter.name) : subject.name;
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(item);
  }
  const data = [...groups].map(([name, group]) => [name, grade(group)]);
  const rows = (weakOnly ? data.filter(([, row]) => row.wrong || row.skipped)
    .sort((a, b) => a[1].accuracy - b[1].accuracy) : data)
    .map(([name, row]) => [name, row.correct, row.wrong, row.skipped, `${row.accuracy}%`]);
  return rows.length ? textbookTable(weakOnly ? 'Review topics' : 'Subject results',
    [weakOnly ? 'Topic' : 'Subject', 'Correct', 'Incorrect', 'Skipped', 'Accuracy'], rows) : '<p>No topics flagged in this attempt.</p>';
}

function reattempt(index) {
  const attempt = state.attempts[index];
  const qs = attempt.items.map(([id]) => questionIndex.get(id)).filter(Boolean);
  start(attempt.title, shuffle(qs), attempt.testId, attempt);
}

function examHistory() {
  view = 'history';
  render(`<h1>Exam history</h1>${state.attempts.length
    ? state.attempts.map((attempt, index) => `<div class="card section row"><div><b>${esc(attempt.title)}</b>
      <p>${esc(new Date(attempt.date).toLocaleString())} · ${attempt.score.toFixed(2)} / ${attempt.items.length}</p></div>
      <button onclick="showResult(${index})">View report</button></div>`).join('')
    : '<p>Submitted exams will appear here.</p>'}`);
}

function questionReview(kind) {
  view = kind;
  const bookmarked = kind === 'question-bookmarks';
  const title = bookmarked ? 'Bookmarked questions' : 'Incorrect-answer revision';
  const ids = bookmarked ? Object.keys(state.questionBookmarks).filter(id => state.questionBookmarks[id]) : state.missed;
  const qs = ids.map(id => questionIndex.get(id)).filter(Boolean);
  render(`<h1>${title}</h1><div class="export no-print">
    <button onclick="retryQuestions('${kind}')" ${qs.length ? '' : 'disabled'}>Practice these questions</button>
    <button class="secondary" onclick="print()" ${qs.length ? '' : 'disabled'}>Print / save PDF</button></div>
    ${qs.length ? qs.map(question => `<article class="card section"><h2>${esc(question.q)}</h2>
      <p><b>${esc(question.a)}</b></p><p>${esc(question.exp)}</p>
      ${bookmarked ? `<button class="secondary no-print" onclick="removeQuestionBookmark('${question.id}')">Remove bookmark</button>` : ''}
    </article>`).join('') : '<p>No questions in this list yet.</p>'}`);
}

function retryQuestions(kind) {
  const ids = kind === 'question-bookmarks' ? Object.keys(state.questionBookmarks).filter(id => state.questionBookmarks[id]) : state.missed;
  start(kind === 'question-bookmarks' ? 'Bookmarked practice' : 'Incorrect-answer practice',
    shuffle(ids.map(id => questionIndex.get(id)).filter(Boolean)), kind);
}

function removeQuestionBookmark(id) {
  delete state.questionBookmarks[id];
  save();
  questionReview('question-bookmarks');
}
