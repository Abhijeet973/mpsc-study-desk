const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = __dirname;
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const context = vm.createContext({ window: { addEventListener() {} } });
for (const file of ['data.js', 'textbook.js', 'textbook-questions.js', 'reader.js']) {
  vm.runInContext(read(file), context, { filename: file });
}
context.esc = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const escape = context.esc;
const edition = '18 December 2026';
const output = path.resolve(process.argv[2] || path.join(root, 'tmp', 'pdfs'));
const id = process.argv[3] || '0-0';
const book = context.window.TEXTBOOK[id];
if (!book?.pdf) throw new Error(`No chapter book configured for ${id}`);
const [sid, index] = id.split('-').map(Number);
const subject = context.window.STUDY_DATA[sid].name;
const chapterNumber = index + 1;
const pagination = process.argv[4] ? JSON.parse(fs.readFileSync(process.argv[4], 'utf8')) : {};
fs.mkdirSync(output, { recursive: true });
const css = `
  ${read('reader.css')}
  @page { size: A4; margin: 18mm 18mm 17mm; @top-left {
    content: "MPSC STUDY DESK  /  ${subject.toUpperCase()}"; font: 8pt "Segoe UI", sans-serif; color: #435361;
  } @bottom-right { content: "Page " counter(page); font: 8pt "Segoe UI", sans-serif; color: #435361; } }
  :root { --ink: #17232d; --muted: #435361; }
  body { margin: 0; color: var(--ink); font: 11pt/1.5 Georgia, "Nirmala UI", serif; }
  a { color: #164763; }
  :is(h1,h2,h3) { line-height: 1.18; font-family: "Segoe UI", "Nirmala UI", sans-serif; }
  .cover { break-after: page; padding: 42mm 0 12mm; border-top: 5px solid #184b67; }
  .cover h1 { font-size: 35pt; margin: 15mm 0 5mm; }
  .cover [lang=mr] { font: 19pt/1.5 "Nirmala UI", sans-serif; }
  .cover .series { font: bold 11pt "Segoe UI", sans-serif; color: #184b67; letter-spacing: .08em; }
  .cover .edition { border-top: 1px solid #c3d3dd; margin-top: 24mm; padding-top: 4mm; }
  .textbook { margin: 0; }
  .textbook section { margin-top: 1.13em; }
  #topic-references { break-inside: avoid; }
  .textbook-toc { break-inside: avoid; }
  .textbook :is(th,td) { font-size: 10.5pt; }
  .question, .answer { break-inside: avoid; margin: 0 0 5mm; }
  .question h3, .answer h3 { font-size: 11pt; margin: 0 0 1mm; }
  .question ol { margin: 0; }
  .answer { margin-bottom: 4mm; }
  .answer p { margin: 1mm 0; }
  .print-toc-page { margin-left: .35em; color: #435361; }
  .answer-key { break-before: page; }
  .muted { color: var(--muted); }
  .tiny { font: 9pt "Segoe UI", "Nirmala UI", sans-serif; }
`;

function documentHtml(book, label, body) {
  return `<!doctype html><html lang="en"><meta charset="utf-8">
    <title>${escape(book.title)} · ${label}</title><style>${css}</style><body>
    <div class="cover">
      <div class="series">MPSC GROUP C PRELIMINARY EXAMINATION</div>
      <h1>${escape(book.title)}</h1>
      <p lang="mr">${escape(book.marathi)}</p>
      <h2>${escape(subject)} · Chapter ${chapterNumber}</h2><p>${label}</p>
      <p class="edition">Chapter edition · ${edition}</p>
    </div>${body}</body></html>`;
}

const questions = context.window.TEXTBOOK_QUESTIONS[id].map((row, index) => {
  const [, , difficulty, , question, answer, ...rest] = row;
  const options = rest.slice(0, 3);
  const correctIndex = (index * 7 + Math.floor(index / 4)) % 4;
  options.splice(correctIndex, 0, answer);
  return { difficulty, question, correct: 'ABCD'[correctIndex], options, answer, explanation: rest[3] };
});
// Use named destinations from a first PDF pass to add verified page numbers.
function addPageNumbers(html, pages) {
  return html.replace(/(<a href="#([^"]+)">[^<]+<\/a>)/g, (link, _, anchor) =>
    pages?.[anchor] ? `${link}<span class="print-toc-page"> · ${pages[anchor]}</span>` : link);
}
const notes = addPageNumbers(context.textbookTheory(book, chapterNumber, subject), pagination.notes);
const test = `<h1>Chapter practice examination</h1>
  <p>${questions.length} original MPSC-style questions. Select one answer for each question.</p>
  <p class="book-links"><a href="#questions">Questions</a> | <a href="#answer-key">Answer key and explanations</a> | <a href="#sources">References</a></p>
  <h2 id="questions">Questions</h2>
  ${questions.map((q, index) => `<article class="question"><h3>${index + 1}. ${escape(q.question)}</h3>
    <ol type="A">${q.options.map(option => `<li>${escape(option)}</li>`).join('')}</ol></article>`).join('')}
  <section class="answer-key" id="answer-key"><h2>Answer key and explanations</h2>
  ${questions.map((q, index) => `<article class="answer"><h3>${index + 1}. ${q.correct} · ${escape(q.answer)}</h3>
    <p>${escape(q.explanation)}</p></article>`).join('')}</section>
  <section id="sources"><h2>References</h2><ul>
    ${book.sources.map(([name, url]) => `<li><a href="${escape(url)}">${escape(name)}</a></li>`).join('')}
  </ul></section>`;

function writeBook(pdf, label, body) {
  const name = path.basename(pdf, '.pdf');
  fs.writeFileSync(path.join(output, `${name}.html`), documentHtml(book, label, body));
}

writeBook(book.pdf.notes, 'Study Notes', notes);
writeBook(book.pdf.questions, 'MCQ Question Bank', addPageNumbers(test, pagination.questions));
