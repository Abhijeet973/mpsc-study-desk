function textbookTable(caption, columns, rows) {
  return `<div class="textbook-table"><table><caption>${esc(caption)}</caption>
    <thead><tr>${columns.map(column => `<th scope="col">${esc(column)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`;
}

function textbookList(items) {
  return `<ul>${items.map(item => `<li>${esc(item)}</li>`).join('')}</ul>`;
}

function textbookTheory(book, number, subjectName) {
  const sections = [
    ['overview', 'Introduction'],
    ...(book.timeline.length ? [['timeline', 'Timeline']] : []),
    ...book.topics.map(topic => [topic.id, topic.title]),
    ...(book.personalities.length ? [['people', 'Important personalities']] : []),
    ['traps', 'Examination traps'],
    ['memory', 'Memory aids'], ['terms', 'English–Marathi terminology'],
    ['revision', 'Quick revision'], ['references', 'References']
  ];
  const paragraphs = items => items.map(item => `<p>${esc(item)}</p>`).join('');
  return `<article class="textbook">
    <header class="textbook-heading">
      <div class="tiny muted">${esc(subjectName)} · Chapter ${number}</div>
      <h1>${esc(book.title)}</h1>
      <p lang="mr">${esc(book.marathi)}</p>
      <div class="tiny muted">${esc(book.importance)} · ${book.minutes} min</div>
    </header>
    <details class="textbook-toc" open><summary>Chapter contents</summary>
      <ol>${sections.map(([id, title]) => `<li><a href="#topic-${id}">${esc(title)}</a></li>`).join('')}</ol>
    </details>
    <section id="topic-overview"><h2>Introduction</h2>${paragraphs(book.intro)}
      <h3>Learning objectives</h3>${textbookList(book.objectives)}
    </section>
    ${book.timeline.length ? `<section id="topic-timeline"><h2>Timeline</h2><ol class="textbook-timeline">
      ${book.timeline.map(([date, change]) => `<li><b>${esc(date)}</b><span>${esc(change)}</span></li>`).join('')}
    </ol></section>` : ''}
    ${book.topics.map(topic => `<section id="topic-${topic.id}">
      <h2>${esc(topic.title)}</h2>${paragraphs(topic.paragraphs)}
      ${topic.diagram ? textbookDiagram(topic.diagram) : ''}
      ${(topic.tables || []).map(table => textbookTable(table.caption, table.columns, table.rows)).join('')}
      ${topic.example ? `<h3>Worked example</h3><p>${esc(topic.example)}</p>` : ''}
      ${topic.facts?.length ? `<div class="callout"><b>Examination points</b>${textbookList(topic.facts)}</div>` : ''}
    </section>`).join('')}
    ${book.personalities.length ? `<section id="topic-people"><h2>Important personalities</h2>
      ${textbookTable('People and their roles', ['Name', 'Position or contribution', 'Context'], book.personalities)}
    </section>` : ''}
    <section id="topic-traps"><h2>Examination traps</h2>${textbookList(book.traps)}</section>
    <section id="topic-memory"><h2>Memory aids</h2>${textbookList(book.memory)}</section>
    <section id="topic-terms"><h2>English–Marathi terminology</h2>
      ${textbookTable('Chapter glossary', ['English', 'Marathi', 'Meaning'], book.glossary)}
    </section>
    <section id="topic-revision"><h2>Quick revision</h2><p>${esc(book.summary)}</p>
      ${textbookTable(book.revisionCaption || 'Major changes by year', book.revisionColumns || ['Years', 'Changes in order'], book.revision)}
    </section>
    <section id="topic-references"><h2>References</h2><ul>
      ${book.sources.map(([name, url]) => `<li><a href="${esc(url)}">${esc(name)}</a></li>`).join('')}
    </ul></section>
  </article>`;
}

function textbookDiagram(diagram) {
  return `<figure class="textbook-diagram">
    <figcaption>${esc(diagram.title)}</figcaption>
    ${diagram.steps
      ? `<ol>${diagram.steps.map(step => `<li>${esc(step)}</li>`).join('')}</ol>`
      : `<dl>${diagram.branches.map(([title, role]) => `<div><dt>${esc(title)}</dt><dd>${esc(role)}</dd></div>`).join('')}</dl>`}
  </figure>`;
}

function usesWorkedQuestions(subjectName) {
  return subjectName === 'Mathematics' || subjectName === 'Reasoning';
}

function workedQuestionLesson(chapter, book, number, subjectName) {
  const topics = book ? book.topics.map(topic => ({
    id: topic.id,
    title: topic.title,
    questions: topic.paragraphs.map(sample => {
      const [question, steps] = sample.replace(/^Sample \d+\. /, '').split(' Solution. ');
      return { question, steps };
    })
  })) : [{
    id: 'samples',
    questions: [...chapter.facts, ...(chapter.examples || [])].map(item => ({
      question: item.q,
      steps: item.exp,
      answer: item.a
    }))
  }];
  return `<article class="textbook">
    <header class="textbook-heading">
      <div class="tiny muted">${esc(subjectName)} · Chapter ${number}</div>
      <h1>${esc(book?.title || chapter.name)}</h1>
      <p lang="mr">${esc(book?.marathi || chapter.mr)}</p>
    </header>
    <h2>Worked sample questions</h2>
    ${topics.map(topic => `<section id="topic-${esc(topic.id)}">
      ${topic.title ? `<h3>${esc(topic.title)}</h3>` : ''}
      ${topic.questions.map(({ question, steps, answer }) => `<div class="note">
        <p><strong>${esc(question)}</strong></p>
        ${steps ? `<p><strong>Quick method</strong> ${esc(steps)}</p>` : ''}
        ${answer ? `<p><strong>Answer</strong> ${esc(answer)}</p>` : ''}
      </div>`).join('')}
    </section>`).join('')}
  </article>`;
}

let readingChapter = null;
let readingTimer;
let pageScrollTimer;
const readingSizes = [16, 18, 20, 22];

function applyReadingPreferences() {
  document.documentElement.dataset.theme = state.preferences.theme === 'dark' ? 'dark' : 'light';
  document.documentElement.style.setProperty('--reading-size', `${state.preferences.size}px`);
}

function adjustReadingSize(delta) {
  const page = currentChapterPage();
  const index = readingSizes.indexOf(state.preferences.size);
  state.preferences.size = readingSizes[Math.max(0, Math.min(readingSizes.length - 1, index + delta))];
  applyReadingPreferences();
  goToChapterPage(page, false);
  save();
}

function toggleTheme() {
  state.preferences.theme = state.preferences.theme === 'dark' ? 'light' : 'dark';
  applyReadingPreferences();
  save();
}

function toggleFocus() {
  document.body.classList.toggle('reading-focus');
  document.querySelector('#focus-button').setAttribute('aria-pressed', document.body.classList.contains('reading-focus'));
  positionChapterRibbon();
}

function positionChapterRibbon() {
  const ribbon = document.getElementById('chapter-ribbon');
  if (ribbon) {
    const header = document.querySelector('body > header');
    ribbon.style.setProperty('--chapter-ribbon-top', (header?.offsetHeight || 0) + 'px');
  }
}

function chapterPageFrame() {
  const frame = document.getElementById('chapter-text');
  return frame?.classList.contains('chapter-pages') ? frame : null;
}

function currentChapterPage() {
  const frame = chapterPageFrame();
  return frame?.clientWidth ? Math.round(frame.scrollLeft / frame.clientWidth) : 0;
}

function updateChapterPager() {
  const frame = chapterPageFrame();
  if (!frame?.clientWidth) return;
  const last = Math.max(0, Math.round((frame.scrollWidth - frame.clientWidth) / frame.clientWidth));
  const page = Math.max(0, Math.min(currentChapterPage(), last));
  document.getElementById('page-count').textContent = `Page ${page + 1} of ${last + 1}`;
  document.getElementById('page-previous').disabled = page === 0;
  document.getElementById('page-next').disabled = page === last;
}

function goToChapterPage(page, smooth = true) {
  const frame = chapterPageFrame();
  if (!frame?.clientWidth) return;
  frame.scrollTo({ left:Math.max(0, page) * frame.clientWidth, behavior:smooth ? 'smooth' : 'instant' });
  updateChapterPager();
}

function trackChapterPage() {
  clearTimeout(pageScrollTimer);
  const id = readingChapter;
  const frame = chapterPageFrame();
  if (!id || !frame) return;
  updateChapterPager();
  pageScrollTimer = setTimeout(() => {
    if (!id || readingChapter !== id || chapterPageFrame() !== frame) return;
    const page = currentChapterPage();
    if (Math.abs(frame.scrollLeft - Math.min(page * frame.clientWidth, frame.scrollWidth - frame.clientWidth)) > 2) {
      goToChapterPage(page);
    }
    if (state.readingPages[id] !== page) {
      state.readingPages[id] = page;
      save();
    }
  }, 140);
}

function setChapterView(mode, restore = true) {
  const text = document.getElementById('chapter-text');
  if (!text) return;
  const paged = mode === 'pages';
  text.classList.toggle('chapter-pages', paged);
  document.getElementById('chapter-pager').hidden = !paged;
  document.getElementById('view-pages').setAttribute('aria-pressed', String(paged));
  document.getElementById('view-continuous').setAttribute('aria-pressed', String(!paged));
  if (paged) goToChapterPage(restore ? state.readingPages[readingChapter] || 0 : 0, false);
  else text.scrollLeft = 0;
  positionChapterRibbon();
}

function changeChapterView(mode) {
  if (!readingChapter || state.preferences.chapterView === mode) return;
  if (mode === 'pages') state.reading[readingChapter] = Math.round(window.scrollY);
  state.preferences.chapterView = mode;
  setChapterView(mode);
  window.scrollTo(0, mode === 'continuous' ? state.reading[readingChapter] || 0 : 0);
  save();
}

function printChapterNotes() {
  if (!androidStudy) { window.print(); return; }
  const chapter = document.querySelector('#chapter-text .textbook');
  if (!chapter) return;
  const printCopy = chapter.cloneNode(true);
  printCopy.querySelectorAll('details').forEach(section => { section.open = true; });
  androidStudy.printChapter(chapter.querySelector('h1')?.textContent || 'Study Desk', printCopy.outerHTML);
}

window.addEventListener('resize', () => {
  positionChapterRibbon();
  goToChapterPage(state.readingPages[readingChapter] || 0, false);
});

window.addEventListener('scroll', () => {
  clearTimeout(readingTimer);
  if (!readingChapter || chapterPageFrame()) return;
  const id = readingChapter;
  const offset = Math.round(window.scrollY);
  // Rendering another view never writes a zero scroll position into the last lesson.
  readingTimer = setTimeout(() => {
    if (readingChapter !== id) return;
    state.reading[id] = offset;
    state.lastRead = id;
    save();
  }, 180);
}, { passive: true });

function openChapter(id) {
  const chapter = chapters().find(item => item.id === id);
  if (chapter) lesson(chapter.sid, subjects[chapter.sid].chapters.indexOf(chapter));
}

function resumeChapterPosition(chapter, resume) {
  readingChapter = chapter.id;
  state.lastRead = chapter.id;
  save();
  if (resume && state.preferences.chapterView !== 'pages' && state.reading[chapter.id]) window.scrollTo(0, state.reading[chapter.id]);
}

function textbookLesson(sid, idx, chapter, book, resume) {
  const subjectName = subjects[sid].name;
  const updatedQuestions = !!window.TEXTBOOK_QUESTIONS[chapter.id];
  const controls = `<div id="chapter-ribbon" class="reader-tools chapter-ribbon no-print" aria-label="Chapter controls">
    <div class="chapter-ribbon-actions">
    <button type="button" class="secondary chapter-back" onclick="subject(${sid})">
      <span aria-hidden="true">←</span> Back to ${esc(subjectName)}
    </button>
      <button class="secondary" onclick="toggleSaved(${sid},${idx})">${state.saved[chapter.id] ? 'Remove bookmark' : 'Bookmark chapter'}</button>
      <button class="secondary" id="focus-button" aria-pressed="false" onclick="toggleFocus()">Focus reading</button>
      <button class="secondary" aria-label="Decrease text size" onclick="adjustReadingSize(-1)">A−</button>
      <button class="secondary" aria-label="Increase text size" onclick="adjustReadingSize(1)">A+</button>
      <button class="secondary" onclick="toggleTheme()">Light / dark</button>
      <button class="secondary" onclick="printChapterNotes()">Print notes</button>
    </div>
    <div class="chapter-ribbon-layout">
      <div role="group" aria-label="Chapter view">
        <button class="secondary" id="view-continuous" onclick="changeChapterView('continuous')">Continuous</button>
        <button class="secondary" id="view-pages" onclick="changeChapterView('pages')">Pages</button>
      </div>
      <div id="chapter-pager" hidden>
        <button class="secondary" id="page-previous" aria-label="Previous page" onclick="goToChapterPage(currentChapterPage()-1)">‹</button>
        <span id="page-count" aria-live="polite"></span>
        <button class="secondary" id="page-next" aria-label="Next page" onclick="goToChapterPage(currentChapterPage()+1)">›</button>
      </div>
    </div>
  </div>`;
  const content = usesWorkedQuestions(subjectName)
    ? workedQuestionLesson(chapter, book, idx + 1, subjectName)
    : textbookTheory(book, idx + 1, subjectName);
  render(controls + `<div id="chapter-text" onscroll="trackChapterPage()">${content}</div><section class="card section no-print">
    <h2>Chapter MCQs</h2><p>${updatedQuestions ? `${chapter.qs.length} original MPSC-style practice questions.` : 'Legacy practice set. The revised question bank is pending.'}</p>
    <div class="export">
      ${book?.pdf ? chapterPdfLinks(book) : ''}
      <button onclick="startChapter(${sid},${idx})">Start chapter exam</button>
      ${updatedQuestions ? `<button class="secondary" onclick="examSetup(${sid},${idx})">Choose topic or difficulty</button>` : ''}
      <button class="secondary" onclick="complete(${sid},${idx})">${state.done[chapter.id] ? 'Undo completion' : 'Mark chapter complete'}</button>
    </div>
    <div class="row section">
      ${idx ? `<button class="secondary" onclick="lesson(${sid},${idx - 1})">Previous chapter</button>` : '<span></span>'}
      ${idx + 1 < subjects[sid].chapters.length ? `<button class="secondary" onclick="lesson(${sid},${idx + 1})">Next chapter</button>` : ''}
    </div>
  </section>`, true);
  resumeChapterPosition(chapter, resume);
  setChapterView(state.preferences.chapterView, resume);
}

function searchNotes() {
  view = 'search';
  render(`<h1>Search study notes</h1><label for="notes-query">Search terms</label>
    <input type="search" class="search" id="notes-query" oninput="showNoteMatches(this.value)">
    <section id="note-matches" aria-live="polite"></section>`);
  document.querySelector('#notes-query').focus();
}

function showNoteMatches(query) {
  const terms = query.trim().normalize('NFC').toLowerCase().split(/\s+/).filter(Boolean);
  const matches = terms.length ? chapters().filter(chapter => {
    const book = window.TEXTBOOK[chapter.id];
    const searchable = [chapter.name, chapter.mr, chapter.intro,
      ...chapter.facts.flatMap(fact => [fact.q, fact.a, fact.exp]),
      ...(chapter.examples || []).flatMap(example => [example.q, example.a, example.exp]),
      ...(book ? [book.title, book.marathi, ...book.intro, book.summary,
        ...book.topics.flatMap(topic => [topic.title, ...topic.paragraphs, ...(topic.facts || []), topic.example || '']),
        ...book.glossary.flat(), ...book.revision.flat(), ...book.timeline.flat()] : [])
    ].join(' ').normalize('NFC').toLowerCase();
    return terms.every(term => searchable.includes(term));
  }) : [];
  document.querySelector('#note-matches').innerHTML = terms.length
    ? `<p>${matches.length} matching chapters</p><div class="chapters">${matches.map(chapter => `<button class="chapter" onclick="openChapter('${chapter.id}')">
        ${esc(window.TEXTBOOK[chapter.id]?.title || chapter.name)} · ${esc(subjects[chapter.sid].name)}
      </button>`).join('')}</div>`
    : '';
}

function revisionSheet(id) {
  view = 'revision';
  const book = window.TEXTBOOK[id];
  const chapter = chapters().find(item => item.id === id);
  const subject = chapter && subjects[chapter.sid];
  if (subject && usesWorkedQuestions(subject.name)) {
    render(workedQuestionLesson(chapter, book, subject.chapters.indexOf(chapter) + 1, subject.name));
    return;
  }
  render(`<article class="textbook"><h1>${esc(book.title)} · quick revision</h1>
    <button class="secondary no-print" onclick="print()">Print / save PDF</button>
    <p>${esc(book.summary)}</p>${textbookTable(book.revisionCaption || 'Major changes by year', book.revisionColumns || ['Years', 'Changes in order'], book.revision)}
    <h2>Examination traps</h2>${textbookList(book.traps)}
    <h2>Memory aids</h2>${textbookList(book.memory)}
    <h2>Terminology</h2>${textbookTable('Chapter glossary', ['English', 'Marathi', 'Meaning'], book.glossary)}
  </article>`);
}

function chapterQuestionExport(id) {
  const chapter = chapters().find(item => item.id === id);
  if (!chapter) return;
  const title = window.TEXTBOOK[id]?.title || chapter.name;
  const items = distinctQuestions(chapter.qs).map(question => ({
    ...question, options: shuffle([question.a, ...question.wrong])
  }));
  view = 'chapter-export';
  render(`<article class="textbook">
    <h1>${esc(title)} · chapter question bank</h1><p lang="mr">${esc(chapter.mr)}</p>
    <p>${items.length} original practice questions · ${esc(subjects[chapter.sid].name)}</p>
    <div class="export no-print"><button onclick="print()">Print / save PDF</button>
      <button class="secondary" onclick="books()">PDF library</button></div>
    <section><h2>Questions</h2>
      ${items.map((item, index) => `<div class="export-question"><h3>${index + 1}. ${esc(item.q)}</h3>
        <ol type="A">${item.options.map(option => `<li>${esc(option)}</li>`).join('')}</ol></div>`).join('')}
    </section>
    <section class="export-key"><h2>Answer key and explanations</h2>
      ${items.map((item, index) => `<div class="export-question"><h3>${index + 1}. ${'ABCD'[item.options.indexOf(item.a)]} · ${esc(item.a)}</h3>
        <p>${esc(item.exp)}</p></div>`).join('')}
    </section>
  </article>`);
}

function formulaSheet() {
  view = 'formulas';
  const rows = [
    ['Percentage', 'Share % = part ÷ whole × 100', 'Use the original amount as the base for percentage change.'],
    ['Successive changes', 'Final = original × (1 + p/100) × (1 + q/100)', 'Use a negative p or q for a decrease.'],
    ['Profit and loss', 'Profit % = (SP − CP) ÷ CP × 100', 'SP is selling price and CP is cost price. For loss, use CP − SP.'],
    ['Discount', 'SP = MP × (1 − d/100)', 'MP is marked price. d is the discount as a percentage of MP.'],
    ['Simple interest', 'SI = P × r × t ÷ 100', 'P is principal, r is the annual rate in percent, and t is time in years.'],
    ['Compound interest', 'Amount = P × (1 + r/100)^t', 'For annual compounding. Interest equals the amount minus P.'],
    ['Ratio allocation', 'First share = total × a ÷ (a + b)', 'a : b is the ratio of the first share to the second.'],
    ['Weighted average', 'Mean = sum(value × weight) ÷ sum(weights)', 'Use group sizes as weights when combining group means.'],
    ['Work rate', 'Time = 1 ÷ (1/a + 1/b)', 'a and b are individual times for the same job. Subtract a rate for a drain.'],
    ['Speed', 'Speed = distance ÷ time', 'Multiply km/h by 5/18 to convert to m/s. Use total distance ÷ total time for average speed.'],
    ['Boats', 'Downstream = u + v; upstream = u − v', 'u is speed in still water and v is current speed, with u > v for upstream travel.'],
    ['Mensuration', 'Circle area = πr²; circumference = 2πr; cylinder volume = πr²h', 'r is radius and h is cylinder height. Use matching units.'],
    ['Simple probability', 'P(event) = favourable outcomes ÷ all possible outcomes', 'This counting method assumes equally likely outcomes.']
  ];
  render(`<article class="textbook"><h1>Mathematics formula sheet</h1>
    <button class="secondary no-print" onclick="print()">Print / save PDF</button>
    ${textbookTable('Common Group C calculations', ['Topic', 'Formula', 'Meaning and conditions'], rows)}
  </article>`);
}
