const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');

const root = __dirname;
const work = path.join(root, 'tmp', 'pdfs', 'revised-volumes');
const browser = process.argv[2] || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const context = vm.createContext({ window: { addEventListener() {} } });
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
for (const file of ['data.js', 'textbook.js', 'textbook-questions.js', 'reader.js']) {
  vm.runInContext(read(file), context, { filename: file });
}
const esc = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
context.esc = esc;
const { STUDY_DATA, TEXTBOOK, TEXTBOOK_QUESTIONS } = context.window;
const slugs = ['Indian_Polity', 'History', 'Geography', 'Economics', 'General_Science',
  'Mathematics', 'Reasoning', 'Current_Affairs'];
assert.equal(Object.keys(TEXTBOOK).length, 131);
assert.equal(Object.values(TEXTBOOK_QUESTIONS).reduce((n, rows) => n + rows.length, 0), 6600);
const css = read('reader.css') + `
  @page { size: A4; margin: 16mm 17mm 17mm;
    @top-left { content: "MPSC STUDY DESK"; color: #3b5569; font: 8pt "Segoe UI", sans-serif; }
    @bottom-right { content: counter(page); color: #3b5569; font: 8pt "Segoe UI", sans-serif; }
  }
  :root { --ink:#172838; --muted:#43576a; --line:#cbd9df; --card:#fff; --reading-size: 10.4pt; }
  html, body { margin:0; color:var(--ink); font:10.4pt/1.42 "Segoe UI","Nirmala UI",sans-serif; }
  a { color:#115b6b; } p { margin:.35em 0 .65em; }
  h1 { font-size:25pt; line-height:1.15; } h2 { font-size:15pt; } h3 { font-size:11.5pt; }
  h1,h2,h3,summary { break-after:avoid; }
  .cover { padding:38mm 7mm 0; border-top:4mm solid #136a70; }
  .cover h1 { font-size:36pt; margin:12mm 0 3mm; } .cover p { font-size:13pt; }
  .volume-contents,.volume-chapter,.answer-section { break-before:page; }
  .volume-contents a { display:block; padding:1.4mm 0; }
  .volume-contents h2 { margin-top:5mm; border-bottom:1px solid #bdd1d5; }
  .textbook { margin:0; font-size:10.4pt; }
  .textbook section { margin-top:4mm; } .textbook p { margin:.35em 0 .7em; }
  .textbook :is(th,td) { font-size:9.5pt; }
  .textbook-toc { display:none; }
  .textbook .note { break-inside:avoid; border-left:2px solid #2d7d82; padding-left:3mm; margin-bottom:3mm; }
  .print-links { display:flex; gap:5mm; font-size:9pt; margin:0 0 4mm; }
  .quiz-item { break-inside:avoid; margin:0 0 3.3mm; }
  .quiz-item h3 { font-size:10.4pt; margin:0 0 1mm; }
  .quiz-item ol { margin:0; padding-left:7mm; columns:2; gap:7mm; }
  .quiz-item li { break-inside:avoid; padding-left:1mm; }
  .answer-section .quiz-item { margin-bottom:2.5mm; }
  .answer-section p { margin:0; }
  .tiny,.muted { color:var(--muted); }
`;

function questionSections(id) {
  const rows = TEXTBOOK_QUESTIONS[id].map((row, index) => {
    const options = row.slice(6, 9);
    const pos = (index * 7 + Math.floor(index / 4)) % 4;
    options.splice(pos, 0, row[5]);
    return { number: index + 1, stem: row[4], options, letter: 'ABCD'[pos], answer: row[5], explanation: row[9] };
  });
  return `<h2>Questions</h2>
    ${rows.map(q => `<article class="quiz-item"><h3>${q.number}. ${esc(q.stem)}</h3>
      <ol type="A">${q.options.map(option => `<li>${esc(option)}</li>`).join('')}</ol></article>`).join('')}
    <section class="answer-section" id="answers-${id}"><h2>Answer key and explanations</h2>
    ${rows.map(q => `<article class="quiz-item"><h3>${q.number}. ${q.letter} · ${esc(q.answer)}</h3>
      <p>${esc(q.explanation)}</p></article>`).join('')}</section>`;
}

function chapterHtml(subject, chapter, index, questions) {
  const id = chapter.id;
  const book = TEXTBOOK[id];
  const worked = context.usesWorkedQuestions(subject.name);
  const content = questions
    ? `<h1>${esc(book.title)}</h1><p lang="mr">${esc(book.marathi)}</p>${questionSections(id)}`
    : worked ? context.workedQuestionLesson(chapter, book, index + 1, subject.name)
      : context.textbookTheory(book, index + 1, subject.name);
  return `<section class="volume-chapter" id="chapter-${id}">
    <div class="print-links"><a href="#contents">Contents</a>${questions ? `<a href="#answers-${id}">Answers for this chapter</a>` : ''}</div>
    ${content.replaceAll(/\b(id|href)="(#?)topic-([^"]+)"/g, (_, attr, hash, anchor) =>
      `${attr}="${hash}topic-${id}-${anchor}"`)}
    </section>`;
}

function makeVolume(value, subjects, questions) {
  const name = value + (questions ? '_MCQs' : '_Notes');
  const title = subjects.length === 1 ? subjects[0].name : 'MPSC Complete';
  const label = questions ? 'Practice questions and explanations' : 'Study notes and worked questions';
  const amount = subjects.flatMap(subject => subject.chapters).reduce((sum, chapter) =>
    sum + (questions ? TEXTBOOK_QUESTIONS[chapter.id].length : 1), 0);
  const contents = subjects.map(subject => `<h2>${esc(subject.name)}</h2>
    ${subject.chapters.map((chapter, index) => `<a href="#chapter-${chapter.id}">
      ${index + 1}. ${esc(TEXTBOOK[chapter.id].title)}${questions ? ` · ${TEXTBOOK_QUESTIONS[chapter.id].length} questions` : ''}</a>`).join('')}`).join('');
  const chapters = subjects.flatMap(subject => subject.chapters.map((chapter, index) =>
    chapterHtml(subject, chapter, index, questions))).join('');
  const source = path.join(work, name + '.html');
  const output = path.join(work, name + '.pdf');
  fs.writeFileSync(source, `<!doctype html><html lang="en"><head><meta charset="utf-8">
    <title>${esc(title)} · ${label}</title><style>${css}</style></head><body>
    <header class="cover"><b>MPSC GROUP C PRELIMINARY EXAMINATION</b><h1>${esc(title)}</h1>
    <p>${label}</p><p>${amount.toLocaleString('en-IN')} ${questions ? 'original MCQs' : 'revised chapters'}</p>
    <p><a href="#contents">Open contents</a></p></header>
    <nav class="volume-contents" id="contents"><h1>Contents</h1>${contents}</nav>${chapters}</body></html>`);
  return { name, source, output };
}

function print(volume) {
  const profile = path.join(work, 'profile-' + volume.name);
  return new Promise((resolve, reject) => {
    const child = spawn(browser, ['--headless', '--disable-gpu', '--disable-background-networking',
      '--no-first-run', '--no-default-browser-check', '--no-pdf-header-footer',
      `--user-data-dir=${profile}`, `--print-to-pdf=${volume.output}`,
      pathToFileURL(volume.source).href], { windowsHide:true, stdio:'ignore' });
    child.on('error', reject);
    child.on('close', code => {
      if (code !== 0 || !fs.existsSync(volume.output) || fs.statSync(volume.output).size < 10000) {
        reject(new Error(`Failed to print ${volume.name} (${code})`));
      } else {
        process.stdout.write(`Printed ${volume.name}\n`);
        resolve();
      }
    });
  });
}

async function main() {
  fs.mkdirSync(work, { recursive:true });
  const jobs = [makeVolume('MPSC_Complete', STUDY_DATA, true),
    makeVolume('MPSC_Complete', STUDY_DATA, false),
    ...STUDY_DATA.flatMap((subject, id) => [makeVolume(slugs[id], [subject], false),
      makeVolume(slugs[id], [subject], true)])];
  const queue = [...jobs];
  await Promise.all(Array.from({ length:3 }, async () => {
    while (queue.length) await print(queue.shift());
  }));
  for (const { output } of jobs) {
    const content = fs.readFileSync(output);
    assert(content.subarray(0, 5).toString() === '%PDF-' && content.subarray(-100).includes('%%EOF'));
  }
  console.log(`Staged ${jobs.length} PDF books in ${work}`);
}

main().catch(error => { console.error(error); process.exitCode = 1; });
