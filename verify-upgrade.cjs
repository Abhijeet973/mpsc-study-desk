const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { setTimeout: delay } = require('node:timers/promises');

global.window = {};
require('./data.js');
require('./textbook.js');
require('./textbook-questions.js');

async function verify() {
  const subjects = window.STUDY_DATA;
  assert.equal(subjects.length, 8);
  assert.equal(subjects.flatMap(subject => subject.chapters).length, 131);
  const revised = Object.entries(window.TEXTBOOK);
  const stems = new Set();
  for (const [id, chapter] of revised) {
    const questions = window.TEXTBOOK_QUESTIONS[id];
    assert(chapter.topics.length >= 1 && chapter.sources.length >= 1, id);
    if (!questions) continue;
    assert(questions.length >= 50, id);
    assert.equal(new Set(questions.map(row => row[0])).size, questions.length);
    const topics = new Set(chapter.topics.map(topic => topic.id));
    const coveredTopics = new Set();
    const difficulty = { easy: 0, intermediate: 0, difficult: 0 };
    for (const row of questions) {
      assert.equal(row.length, 10);
      assert(row.every(value => typeof value === 'string' && value.trim()));
      assert(topics.has(row[1]));
      coveredTopics.add(row[1]);
      const stem = row[4].normalize('NFC').trim().toLowerCase();
      assert(!stems.has(stem), `Duplicate revised question: ${row[4]}`);
      stems.add(stem);
      assert.equal(new Set(row.slice(5, 9).map(option => option.trim().toLowerCase())).size, 4);
      assert(Object.hasOwn(difficulty, row[2]));
      difficulty[row[2]]++;
    }
    assert.deepEqual(coveredTopics, topics);
    assert(Math.abs(difficulty.easy - questions.length * 0.3) <= 1);
    assert(Math.abs(difficulty.intermediate - questions.length * 0.5) <= 1);
    assert(Math.abs(difficulty.difficult - questions.length * 0.2) <= 1);
  }
  const bankCount = subjects.flatMap(subject => subject.chapters)
    .reduce((total, chapter) => total + (window.TEXTBOOK_QUESTIONS[chapter.id] || chapter.qs).length, 0);

  if (!process.argv[2]) {
    console.log('Content checks passed. Pass a Chrome executable path for the browser checks.');
    return;
  }

  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mpsc-verify-'));
  const appPort = 49000 + process.pid % 10000;
  const origin = `http://127.0.0.1:${appPort}`;
  const storage = path.join(profile, 'device-data');
  const backend = spawn(process.execPath, [path.join(__dirname, 'study-server.cjs')], {
    env: { ...process.env, MPSC_STUDY_PORT:String(appPort), MPSC_STUDY_DATA_DIR:storage },
    windowsHide:true, stdio:'ignore'
  });
  const chrome = spawn(process.argv[2], [
    '--headless', '--no-first-run', '--disable-background-networking', '--remote-debugging-port=0',
    `--user-data-dir=${profile}`, 'about:blank'
  ], { windowsHide: true, stdio: 'ignore' });
  let socket;
  try {
    await until(async () => fetch(origin+'/api/health').then(response => response.ok).catch(() => false));
    const port = (await until(() => {
      try { return fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; }
      catch { return false; }
    })).trim();
    const [tab] = await fetch(`http://localhost:${port}/json/list`).then(response => response.json());
    socket = new WebSocket(tab.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      socket.addEventListener('open', resolve, { once: true });
      socket.addEventListener('error', reject, { once: true });
    });
    let command = 0;
    const replies = new Map();
    const requests = [];
    socket.addEventListener('message', event => {
      const message = JSON.parse(event.data);
      if (message.method === 'Network.requestWillBeSent') requests.push(message.params.request.url);
      replies.get(message.id)?.(message);
    });
    const call = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++command;
      replies.set(id, message => {
        replies.delete(id);
        if (message.error) reject(new Error(JSON.stringify(message.error)));
        else resolve(message.result);
      });
      socket.send(JSON.stringify({ id, method, params }));
    });
    const run = async expression => {
      const response = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (response.exceptionDetails) throw new Error(response.result.description);
      return response.result.value;
    };
    await call('Network.enable');
    await call('Page.navigate', { url: origin + '/' });
    await until(() => run(`typeof all === "function" && all().length === ${bankCount} && !!document.querySelector(".hero")`));
    assert.equal(await run('chapters().length'), 131);
    assert.equal(await run(`state = readProgress({done: {'0-1': true}, scores: {'0-1': 10}, saved: {'0-1': true}, missed: ['0-0-0']}); save();`), true);
    await run(`lesson(0,0); document.querySelector('#focus-button').click();`);
    assert(await run(`document.body.classList.contains('reading-focus') && document.querySelectorAll('.textbook section').length === 16`));
    await run(`toggleTheme(); adjustReadingSize(1); toggleSaved(0,0); window.scrollTo(0,1200);`);
    await until(() => run(`state.reading['0-0'] > 1000`));
    await run(`home(); resumeReading();`);
    assert(await run('window.scrollY > 1000'));
    await run(`searchNotes(); showNoteMatches('Elijah Impey');`);
    assert(await run(`document.querySelector('#note-matches').textContent.includes('Historical Background of the Indian Constitution')`));
    await run(`examSetup(0,0); document.querySelector('#exam-topic').value='origins'; launchCustom({preventDefault(){}});`);
    assert(await run(`quiz.qs.length > 0 && quiz.qs.every(q => q.topic === 'origins') && !document.querySelector('.callout')`));
    await run(`lesson(0,1);`);
    assert(await run(`document.querySelector('.textbook h1').textContent === 'Making of the Indian Constitution' &&
      document.querySelector('[href="books/chapters/Polity_02_Notes.pdf"]') &&
      questionIndex.has('0-1-0')`));
    await run(`examSetup(0,1); document.querySelector('#exam-topic').value='composition'; launchCustom({preventDefault(){}});`);
    assert(await run(`quiz.qs.length > 0 && quiz.qs.every(q => q.chapter === '0-1' && q.topic === 'composition')`));
    await run(`lesson(0,2);`);
    assert(await run(`document.querySelector('.textbook h1').textContent === 'Salient Features and Sources of the Constitution' &&
      document.querySelector('[href="books/chapters/Polity_03_MCQs.pdf"]')`));
    await run(`startChapter(0,2);`);
    assert(await run(`quiz.qs.length === 50 && quiz.qs.every(q => q.chapter === '0-2')`));
    await run(`makeMock();`);
    assert(await run(`quiz.qs.length === 100 && distinctQuestions(quiz.qs).length === 100 &&
      quiz.minutes === 60 && !!document.querySelector('#exam-timer')`));
    await run(`startChapter(0,0); markForReview(); bookmarkQuestion(); answer(quiz.qs[0].opts.indexOf(quiz.qs[0].a));
      jump(1); answer(quiz.qs[1].opts.findIndex(option => option !== quiz.qs[1].a)); finish();`);
    assert(await run(`state.attempts[0].score === 0.75 && state.attempts[0].items.length === 75 &&
      state.missed.length === 2 && document.querySelector('h2').textContent.includes('0.75')`));
    await run(`reattempt(0); const testItems = quiz.qs; start('Timer check', testItems.slice(0, 2), 'timer-test', {minutes: 1});
      quiz.deadline = Date.now() - 1000; updateExamTimer();`);
    assert(await run(`state.attempts[0].score === 0 && document.body.textContent.includes('Time expired')`));
    assert.equal(await run('save()'),true);
    const stored = JSON.parse(fs.readFileSync(path.join(storage,'progress.json'),'utf8'));
    assert.equal(stored.progress.attempts.length,2);
    await call('Storage.clearDataForOrigin', { origin, storageTypes:'all' });
    await call('Page.reload');
    await until(() => run(`typeof state !== 'undefined' && state.attempts.length === 2`));
    assert(await run(`state.saved['0-0'] && state.saved['0-1'] && state.done['0-1'] &&
      questionIndex.has('0-0-0') && state.preferences.theme === 'dark'`));
    await run(`backup(); const restoreInput = document.querySelector('input[type=file]');
      const transfer = new DataTransfer();
      transfer.items.add(new File([JSON.stringify(state)], 'backup.json', {type:'application/json'}));
      restoreInput.files = transfer.files;
      importProgress(restoreInput);`);
    assert(await run(`document.querySelector('#backupStatus').textContent === 'Progress restored to this device.' &&
      state.attempts.length === 2 && state.done['0-1']`));
    await run(`showAtlas('maharashtra');`);
    assert(await run(`ATLAS_BOUNDARIES.maharashtra.length === 36 &&
      document.querySelectorAll('#atlas-places option[value^="region-"]').length === 36 &&
      document.querySelector('#atlas-map').width > 0`));
    await run(`const chooseAtlasResult = term => {
      const search = document.querySelector('#atlas-search');
      search.value = term; search.dispatchEvent(new Event('input'));
      const list = document.querySelector('#atlas-places');
      list.selectedIndex = Array.from(list.options).findIndex(option => option.text.split(' · ')[0] === term);
      list.dispatchEvent(new Event('change'));
    }; chooseAtlasResult('Kalsubai');`);
    assert(await run(`document.querySelector('#atlas-description').textContent.includes('1,646')`));
    await run(`document.querySelector('[data-atlas-page=india]').click(); chooseAtlasResult('Rajasthan');`);
    assert(await run(`ATLAS_BOUNDARIES.india.length === 36 &&
      document.querySelector('#atlas-description').textContent.includes('3,42,239')`));
    await run(`document.querySelector('[data-atlas-page=world]').click(); chooseAtlasResult('Suez Canal');`);
    assert(await run(`document.querySelector('#atlas-description').textContent.includes('Mediterranean')`));
    assert(requests.filter(url => /^https?:/.test(url)).every(url => url.startsWith(origin+'/')));
    await run(`books();`);
    const pdfs = await run(`Array.from(document.querySelectorAll('a[download]'), a => a.getAttribute('href'))`);
    assert.equal(pdfs.length, 20 + 2 * revised.filter(([, chapter]) => chapter.pdf).length);
    for (const pdf of pdfs) {
      assert.equal(fs.readFileSync(path.join(__dirname, pdf)).subarray(0, 4).toString(), '%PDF');
    }
    await run(`document.querySelector('#pdf-chapter').value = '5-0'; chapterQuestionExport('5-0');`);
    assert(await run(`document.querySelectorAll('section:not(.export-key) > .export-question').length === 50 &&
      document.querySelectorAll('.export-key .export-question').length === 50 &&
      document.querySelector('.export-key').textContent.includes('Answer key')`));
    console.log(`Browser checks passed for device-file persistence after clearing browser storage, offline maps, study workflows and ${pdfs.length} PDF targets.`);
  } finally {
    socket?.close();
    if (backend.exitCode === null) backend.kill();
    if (chrome.exitCode === null) {
      chrome.kill();
      await delay(750);
    }
    const actualProfile = fs.realpathSync(profile);
    const localTemp = fs.realpathSync(os.tmpdir());
    if (path.dirname(actualProfile) === localTemp && path.basename(actualProfile).startsWith('mpsc-verify-')) {
      fs.rmSync(actualProfile, { recursive: true, force: true, maxRetries: 2 });
    }
  }
}

async function until(check) {
  for (let i = 0; i < 100; i++) {
    const value = await check();
    if (value) return value;
    await delay(100);
  }
  throw new Error('Browser check timed out');
}

verify().catch(error => { console.error(error); process.exitCode = 1; });
