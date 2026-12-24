const side=document.getElementById('side'),main=document.getElementById('main');
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let subjects=window.STUDY_DATA||[],state=defaultProgress(),view='home',quiz=null;
const androidStudy = window.AndroidStudy;
if (androidStudy) document.body.classList.add('android-app');
let chapterZoomEnabled = false;

function setSidebarOpen(open, moveFocus = true) {
  const button = document.getElementById('sidebar-toggle');
  const wasOpen = side.classList.contains('open');
  side.classList.toggle('open', open);
  button.setAttribute('aria-expanded', String(open));
  if (androidStudy) {
    document.body.classList.toggle('sidebar-open', open);
    if (!open && moveFocus && wasOpen) button.focus();
    side.inert = !open;
    androidStudy.setChapterZoom(!open && chapterZoomEnabled);
    if (open && moveFocus) side.querySelector('#hide-sidebar')?.focus();
  }
}

function toggleSidebar() {
  setSidebarOpen(!side.classList.contains('open'));
}

function closeAndroidSidebar() {
  if (!androidStudy || !side.classList.contains('open')) return false;
  setSidebarOpen(false);
  return true;
}

function handleAndroidBack() {
  if (closeAndroidSidebar()) return true;
  if (readingChapter) {
    const chapter = chapters().find(item => item.id === readingChapter);
    if (chapter) { subject(chapter.sid); return true; }
  }
  if (view === 'home') return false;
  if (view === 'quiz') androidStudy.confirmLeaveQuiz();
  else if (view === 'result') examHistory();
  else if (['revision', 'chapter-export', 'formulas'].includes(view)) books();
  else home();
  return true;
}

function leaveAndroidQuiz() {
  if (view !== 'quiz') return;
  const chapter = quiz.id.match(/^(?:revised-|custom-)?(\d+)-(\d+)$/);
  if (chapter && subjects[Number(chapter[1])]?.chapters[Number(chapter[2])]) {
    lesson(Number(chapter[1]), Number(chapter[2]), true);
  } else {
    examSetup();
  }
}
const deviceProgress = window.MPSC_DEVICE_PROGRESS;
let progressRevision = deviceProgress?.revision ?? 0;
let pendingProgress;
let savingProgress;
let progressStatus = deviceProgress?.error || (deviceProgress?.token || androidStudy
  ? 'Progress saved on this device' : 'File preview · open OPEN_STUDY_DESK.bat to save progress');

if (deviceProgress?.progress) state = readProgress(deviceProgress.progress);
if (androidStudy) {
  try { state = readProgress(JSON.parse(androidStudy.loadProgress())); }
  catch { progressStatus = 'Saved progress could not be read. Restore a backup to recover it.'; }
} else if (typeof location !== 'undefined' && location.protocol === 'file:') {
  try { state = readProgress(JSON.parse(localStorage.getItem('mpsc-study-desk-offline-v2') || '{}')); } catch {}
}

function showProgressStatus(value) {
  progressStatus = value;
  const label = document.querySelector('#device-progress-status');
  if (label) label.textContent = value;
}

async function flushProgress() {
  while (pendingProgress) {
    const active = pendingProgress;
    pendingProgress = undefined;
    const body = JSON.stringify({ revision:progressRevision, progress:active });
    try {
      const response = await fetch('/api/progress', {
        method:'POST', headers:{ 'Content-Type':'application/json', 'X-MPSC-Session':deviceProgress.token },
        body, keepalive:new TextEncoder().encode(body).byteLength < 60000
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      progressRevision = result.revision;
    } catch (error) {
      pendingProgress ??= active;
      showProgressStatus(error.message + ' Progress is unsaved. Export a backup to keep this session.');
      return false;
    }
  }
  showProgressStatus('Progress saved on this device');
  return true;
}

function save() {
  if (androidStudy) {
    const stored = androidStudy.saveProgress(JSON.stringify(state));
    showProgressStatus(stored ? 'Progress saved on this device' : 'Progress could not be saved on this device.');
    return Promise.resolve(stored);
  }
  if (!deviceProgress?.token) return Promise.resolve(false);
  pendingProgress = structuredClone(state);
  showProgressStatus('Saving progress to this device…');
  savingProgress ??= flushProgress().finally(() => { savingProgress = undefined; });
  return savingProgress;
}
const shuffle=a=>{let b=[...a];for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
const all=()=>subjects.flatMap(s=>s.chapters.flatMap(c=>c.qs));
const chapters=()=>subjects.flatMap(s=>s.chapters);
const progress=s=>Math.round(s.chapters.filter(c=>state.done[c.id]).length/s.chapters.length*100);
const pct=()=>Math.round(chapters().filter(c=>state.done[c.id]).length/chapters().length*100);
function nav(){side.innerHTML='<div class="sidebar-dismiss"><strong>Study Desk</strong><button type="button" id="hide-sidebar" onclick="setSidebarOpen(false)">Hide</button></div><button class="'+(view==='home'?'active':'')+'" onclick="home()">⌂ &nbsp; Dashboard</button><button onclick="roadmap()">▤ &nbsp; Study plan</button><button onclick="books()">▣ &nbsp; PDF library</button><h3>Maps</h3><button onclick="showAtlas(&#39;maharashtra&#39;)">Maharashtra map</button><button onclick="showAtlas(&#39;india&#39;)">India map</button><button onclick="showAtlas(&#39;world&#39;)">World map</button><button onclick="glossary()">Aa &nbsp; Marathi glossary</button><button onclick="backup()">⇩ &nbsp; Progress backup</button><button onclick="examSetup()">✓ &nbsp; Practice exams</button><button onclick="examHistory()">Exam history</button><button onclick="searchNotes()">Search notes</button><button onclick="questionReview(\'question-bookmarks\')">Bookmarked questions</button><button onclick="bookmarks()">★ &nbsp; Saved chapters</button><button onclick="questionReview(\'mistakes\')">↻ &nbsp; Mistake review</button><h3>Subjects</h3>'+subjects.map(s=>'<button class="'+(view==='s'+s.id?'active':'')+'" onclick="subject('+s.id+')">'+s.icon+' &nbsp; '+esc(s.name)+'<small>'+progress(s)+'%</small></button>').join('')+'<h3>Reference</h3><button onclick="sources()">Sources & scope</button>'}
function render(html, zoomChapter = false){chapterZoomEnabled=zoomChapter;if(!view.startsWith('map-')&&typeof atlasCleanup==='function')atlasCleanup();if(view!=='quiz')afterLeavingView();readingChapter=null;document.body.classList.remove('reading-focus');main.innerHTML=html+'<footer>Offline study material · '+all().length.toLocaleString()+' practice questions · <span id="device-progress-status" role="status">'+esc(progressStatus)+'</span></footer>';nav();setSidebarOpen(false,false);window.scrollTo(0,0)}
function days(){return Math.max(0,Math.ceil((new Date('2027-01-24T00:00:00+05:30')-new Date())/86400000))}
function home(){view='home';let n=chapters().filter(c=>state.done[c.id]).length;render('<section class="hero"><div><div class="tiny" style="color:#9dc9ff">YOUR STUDY PLAN</div><h1>Ready for Group C, Abhijeet?</h1><p>Study one chapter at a time, test your recall and revise your weak areas. Open the textbook chapter, resume your reading or choose a subject below.</p><button onclick="resumeReading()" style="background:#fff;color:#15395f">Resume reading</button></div><div class="days"><strong>'+days()+'</strong>days to exam<br><small>24 Jan 2027</small></div></section><div class="grid"><div class="card stat"><span class="muted">Chapters completed</span><strong>'+n+' / '+chapters().length+'</strong><div class="bar"><span style="width:'+pct()+'%"></span></div></div><div class="card stat"><span class="muted">Practice question bank</span><strong>'+all().length+'</strong><span class="tiny muted">Across all 8 subjects</span></div><div class="card stat"><span class="muted">Tests recorded</span><strong>'+Object.keys(state.scores).length+'</strong><span class="tiny muted">Best scores saved per test</span></div></div><section class="section"><div class="row"><h2>Subjects</h2><button class="secondary" onclick="books()">Download PDF books</button><button class="secondary" onclick="examSetup()">Start mixed mock</button></div><div class="grid">'+subjects.map(s=>'<article class="card subject" role="button" tabindex="0" onclick="subject('+s.id+')" onkeydown="if(event.key===\'Enter\')subject('+s.id+')"><div class="glyph">'+s.icon+'</div><h3>'+esc(s.name)+'</h3><div class="muted">'+esc(s.mr)+'</div><div class="bottom"><div class="row tiny"><span>'+s.chapters.length+' chapters · '+s.chapters.reduce((a,c)=>a+c.qs.length,0)+' MCQs</span><span>'+progress(s)+'%</span></div><div class="bar"><span style="width:'+progress(s)+'%"></span></div></div></article>').join('')+'</div></section>')}
function subject(id){let s=subjects[id];view='s'+id;render('<div class="row"><div><div class="muted tiny">SUBJECT / '+esc(s.mr)+'</div><h1>'+esc(s.name)+'</h1></div><div class="export"><button onclick="startSubject('+id+')">Subject practice</button>'+links(id)+'</div></div><div class="card"><div class="row"><b>'+s.chapters.filter(c=>state.done[c.id]).length+' of '+s.chapters.length+' chapters complete</b><b>'+progress(s)+'%</b></div><div class="bar"><span style="width:'+progress(s)+'%"></span></div></div><section class="section"><div class="row"><h2>Chapter-wise notes</h2><input class="search" placeholder="Find a chapter…" oninput="filterChapters(this.value)"></div><div class="chapters">'+s.chapters.map((c,i)=>'<article class="chapter" data-search="'+esc((window.TEXTBOOK[c.id]?.title || c.name).toLowerCase()+' '+c.mr)+'" onclick="lesson('+id+','+i+')" tabindex="0" role="button" onkeydown="if(event.key===\'Enter\')lesson('+id+','+i+')"><div class="number">'+(i+1)+'</div><div class="grow"><h3>'+esc(window.TEXTBOOK[c.id]?.title || c.name)+'</h3><span class="muted tiny">'+esc(c.mr)+' · '+c.qs.length+' questions</span></div>'+(state.done[c.id]?'<span class="pill">Complete</span>':'<span class="tiny muted">Study chapter</span>')+'</article>').join('')+'</div></section>')}
function filterChapters(v){document.querySelectorAll('.chapter').forEach(e=>e.hidden=!e.dataset.search.includes(v.toLowerCase()))}
function lesson(sid,idx,resume=false){let s=subjects[sid],c=s.chapters[idx];view='s'+sid;const book=window.TEXTBOOK[c.id];if(book||usesWorkedQuestions(s.name)){textbookLesson(sid,idx,c,book,resume);return}let base=c.facts;render('<div class="row no-print"><button class="secondary" onclick="subject('+sid+')">All '+esc(s.name)+' chapters</button><div class="row"><button class="secondary" onclick="toggleSaved('+sid+','+idx+')">'+(state.saved[c.id]?'★ Saved':'☆ Save')+'</button><button class="secondary" onclick="print()">Print / save PDF</button></div></div><p class="muted tiny" style="margin-top:20px">CHAPTER '+(idx+1)+' · '+esc(c.mr)+'</p><h1>'+esc(c.name)+'</h1><div class="card"><p class="muted tiny">Legacy lesson</p><h2>Core concepts</h2><p>'+esc(c.intro)+'</p><h2>Exam-ready notes</h2>'+base.map(q=>'<div class="note"><h3>'+esc(q.q)+'</h3><b>'+esc(q.a)+'</b><p>'+esc(q.exp)+'</p></div>').join('')+'<div class="callout"><b>Quick revision</b><br>'+base.map(q=>esc(q.a)).join(' · ')+'</div><details><summary><b>Revision flashcards</b></summary>'+base.map(q=>'<details class="note"><summary>'+esc(q.q)+'</summary><b>'+esc(q.a)+'</b><p>'+esc(q.exp)+'</p></details>').join('')+'</details>'+(c.examples?'<h2 class="section">Worked examples</h2>'+c.examples.map(q=>'<div class="note"><b>'+esc(q.q)+'</b><p>Answer: '+esc(q.a)+'</p><p>'+esc(q.exp)+'</p></div>').join(''):'')+'</div><div class="section card no-print"><h2>Practice and track</h2><p>Recall the facts without reading the notes. Mark the chapter complete when you can explain each key concept.</p><div class="row"><button onclick="startChapter('+sid+','+idx+')">Attempt '+distinctQuestions(c.qs).length+' MCQs</button><button class="secondary" onclick="complete('+sid+','+idx+')">'+(state.done[c.id]?'✓ Completed (undo)':'Mark complete')+'</button>'+(idx+1<s.chapters.length?'<button class="secondary" onclick="lesson('+sid+','+(idx+1)+')">Next chapter</button>':'')+'</div></div>');resumeChapterPosition(c,resume)}
function complete(s,i){let c=subjects[s].chapters[i];state.done[c.id]=!state.done[c.id];if(state.preferences.chapterView!=='pages')state.reading[c.id]=window.scrollY;save();lesson(s,i,true)}
function toggleSaved(s,i){let c=subjects[s].chapters[i];state.saved[c.id]=!state.saved[c.id];if(state.preferences.chapterView!=='pages')state.reading[c.id]=window.scrollY;save();lesson(s,i,true)}
function bookmarks(){view='saved';let cs=chapters().filter(c=>state.saved[c.id]);render('<h1>Saved chapters</h1>'+(cs.length?cs.map(c=>'<div class="chapter" onclick="lesson('+c.sid+','+subjects[c.sid].chapters.indexOf(c)+')"><div><h3>'+esc(c.name)+'</h3><span class="muted">'+esc(subjects[c.sid].name)+'</span></div></div>').join(''):'<div class="card">Save a chapter while reading to return to it here.</div>'))}
function roadmap(){view='plan';render('<h1>37-day study plan</h1><p class="muted">Designed around your semester exams, 5–18 January. Adjust the plan after practice.</p><div class="two"><div class="card"><h2>18 Dec – 4 Jan</h2><ul class="schedule"><li>18–20 Dec: Polity</li><li>21–23 Dec: History</li><li>24–26 Dec: Geography</li><li>27–28 Dec: Economics</li><li>29–31 Dec: Science</li><li>1–2 Jan: Mathematics</li><li>3–4 Jan: Reasoning and mixed revision</li></ul></div><div class="card"><h2>5–24 January</h2><ul class="schedule"><li>5–18 Jan: semester priority; 45–60 min MPSC revision daily</li><li>19 Jan: History & Geography</li><li>20 Jan: Polity & Economics</li><li>21 Jan: Science & Current Affairs</li><li>22 Jan: Mathematics & Reasoning</li><li>23 Jan: mock and error review</li><li>24 Jan: examination</li></ul></div></div><div class="card section"><h2>Daily target</h2><p>75 min theory · 30 min current affairs · 45 min MCQ practice · 30 min recall. On semester exam days, reduce to 20 min notes + 20 min MCQs + 10 min current affairs.</p><p>Revision spacing: revisit notes after 1, 3 and 7 days. Aim for accuracy before increasing speed.</p></div>')}
function startChapter(s,i){const c=subjects[s].chapters[i];start(window.TEXTBOOK[c.id]?.title || c.name,shuffle(c.qs),window.TEXTBOOK_QUESTIONS[c.id] ? 'revised-'+c.id : c.id)}
function startSubject(s){const sub=subjects[s];start(sub.name+' practice',shuffle(distinctQuestions(sub.chapters.flatMap(c=>c.qs))).slice(0,25),'subject-'+s)}
function makeMock() {
  const perSubject = Math.floor(EXAM_PROFILE.count / subjects.length);
  const seed = distinctQuestions(subjects.flatMap(subject =>
    shuffle(distinctQuestions(subject.chapters.flatMap(chapter => chapter.qs))).slice(0, perSubject)));
  const pool = distinctQuestions([...seed, ...shuffle(all())]).slice(0, EXAM_PROFILE.count);
  start('100-question mixed mock', shuffle(pool), 'full-mock', { minutes: EXAM_PROFILE.minutes });
}
const slugs=['Indian_Polity','History','Geography','Economics','General_Science','Mathematics','Reasoning','Current_Affairs'];
function links(id){return '<a class="booklink" href="books/'+slugs[id]+'_Notes.pdf" download>Notes PDF</a><a class="booklink" href="books/'+slugs[id]+'_MCQs.pdf" download>MCQs PDF</a>'}
function chapterPdfLinks(book) {
  return `<a class="booklink" href="${esc(book.pdf.notes)}" download>Notes PDF</a>
    <a class="booklink" href="${esc(book.pdf.questions)}" download>MCQs PDF</a>`;
}

function books() {
  view = 'books';
  const revisedBooks = Object.values(window.TEXTBOOK).filter(book => book.pdf);
  render(`<h1>PDF library</h1>
    <section class="card"><h2>Revised chapter books</h2>
      ${revisedBooks.map(book => `<div class="row library-row"><b>${esc(book.title)}</b><div class="export">${chapterPdfLinks(book)}</div></div>`).join('')}
    </section>
    <section class="card section"><h2>Official previous paper</h2>
      <p>MPSC Group C Combined Prelims 2024, held 1 June 2025. Use the Set A column of the final key with this booklet.</p>
      <div class="export">
        <a class="booklink" href="books/previous-papers/MPSC_Group_C_Prelims_2024_Paper.pdf" download>Question paper</a>
        <a class="booklink" href="books/previous-papers/MPSC_Group_C_Prelims_2024_Final_Key.pdf" download>Final answer key</a>
      </div>
    </section>
    <section class="card section"><h2>Printable study sheets and reports</h2>
      <div class="export">
        ${Object.entries(window.TEXTBOOK).map(([id, book]) => `<button class="secondary" onclick="revisionSheet('${id}')">${esc(book.title)} revision</button>`).join('')}
        <button class="secondary" onclick="formulaSheet()">Mathematics formulas</button>
        <button class="secondary" onclick="glossary()">Marathi glossary</button>
        <button class="secondary" onclick="questionReview('question-bookmarks')">Bookmarked questions</button>
        <button class="secondary" onclick="questionReview('mistakes')">Incorrect answers</button>
        <button class="secondary" onclick="examHistory()">Performance reports</button>
      </div>
    </section>
    <section class="card section"><h2>Print an individual chapter</h2>
      <div class="exam-fields">
        <label>Chapter <select id="pdf-chapter">
          ${subjects.map(subject => `<optgroup label="${esc(subject.name)}">
            ${subject.chapters.map(chapter => `<option value="${chapter.id}">${esc(window.TEXTBOOK[chapter.id]?.title || chapter.name)}</option>`).join('')}
          </optgroup>`).join('')}
        </select></label>
        <button class="secondary" onclick="openChapter(document.querySelector('#pdf-chapter').value)">Open notes for printing</button>
        <button class="secondary" onclick="chapterQuestionExport(document.querySelector('#pdf-chapter').value)">Open MCQs for printing</button>
      </div>
    </section>
    <section class="card section"><h2>Revised combined books</h2><div class="export">
      <a class="booklink" href="books/MPSC_Complete_Notes.pdf" download>All subjects, notes PDF</a>
      <a class="booklink" href="books/MPSC_Complete_MCQs.pdf" download>All subjects, MCQs PDF</a>
    </div></section>
    <section class="card section"><h2>Revised subject books</h2>
      ${subjects.map(subject => `<div class="row library-row"><b>${esc(subject.name)}</b>
        <div class="export">${links(subject.id)}</div></div>`).join('')}
    </section>`);
}
function backup() {
  view = 'backup';
  const locationInfo = androidStudy ? 'Progress is saved in the app’s private storage on this phone.'
    : deviceProgress?.token ? 'Study progress is stored in userdata/progress.json beside the app.'
    : 'File preview. Use OPEN_STUDY_DESK.bat for device saves.';
  const restoreInfo = androidStudy ? 'Choose a JSON backup from your computer or a previous Study Desk installation.'
    : 'For older browser progress, export from index.html in your original browser profile and restore the JSON in the desktop launcher.';
  const restoreControl = androidStudy ? '<button class="secondary" onclick="androidStudy.pickProgressBackup()">Restore backup</button>'
    : '<label class="booklink">Restore backup <input type="file" accept="application/json,.json" onchange="importProgress(this)" style="max-width:220px"></label>';
  render('<h1>Progress backup</h1><div class="card"><p>'+esc(locationInfo)+'</p><p>'+esc(restoreInfo)+'</p><div class="export"><button onclick="exportProgress()">Export progress</button>'+restoreControl+'</div><p id="backupStatus" role="status"></p></div>');
}
function exportProgress(){const json=JSON.stringify(state,null,2);if(androidStudy){androidStudy.exportProgress(json);return}const blob=new Blob([json],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='MPSC_progress_backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function glossary(){view='glossary';render('<h1>English–Marathi glossary</h1><button class="secondary no-print" onclick="print()">Print / save PDF</button><p class="muted">Key terminology for each subject.</p>'+subjects.map(s=>'<section class="card section"><h2>'+esc(s.name)+'</h2>'+Object.entries(window.GLOSSARY[s.id]).map(([a,b])=>'<div class="row library-row"><b>'+esc(a)+'</b><span>'+esc(b)+'</span></div>').join('')+'</section>').join(''))}
function resumeReading() {
  const chapter = chapters().find(item => item.id === state.lastRead);
  if (chapter) lesson(chapter.sid, subjects[chapter.sid].chapters.indexOf(chapter), true);
  else lesson(0, 0);
}

function sources() {
  view = 'sources';
  render(`<h1>Sources and coverage</h1>
    <section class="card"><h2>Edition status</h2>
      <p>${Object.keys(window.TEXTBOOK).length} of ${chapters().length} chapters have revised theory. ${Object.keys(window.TEXTBOOK_QUESTIONS).length} have revised practice questions. The PDF library contains the 18 revised subject and combined volumes.</p>
      <p>Current Affairs chapters cite dated sources through December 2026.</p>
    </section>
    <section class="card section"><h2>MPSC examination documents</h2><ul>
      <li><a href="https://mpsc.gov.in/examination_syllabus/18">Official syllabus listing</a></li>
      <li><a href="https://mpsc.gov.in/examination_scheme/17">Official examination scheme listing</a></li>
      <li><a href="https://mpsc.gov.in/prev_que_papers/9">Official previous question papers</a></li>
      <li><a href="https://mpsc.gov.in/answer_keys_of_examinations/45">Official answer keys</a></li>
      <li><a href="https://mymaharashtra.in/en/shikshan/talathi-bharti-2026-syllabus-mpsc-group-c-exam-pattern-previous-papers-10540">Published summary of the syllabus and scoring scheme</a></li>
    </ul><p>The 2024 booklet cover confirms the 100-question, one-hour format and quarter-mark deduction. That official paper and its final key are available offline in the PDF library.</p></section>`);
}

async function importProgress(input) {
  if (!input.files?.[0]) return;
  try {
    await restoreProgressBackup(await input.files[0].text());
  } catch {
    const status = document.querySelector('#backupStatus');
    if (status) status.textContent = 'Could not read the backup file.';
  } finally {
    input.value = '';
  }
}

function importAndroidProgress(json) {
  if (androidStudy) {
    if (view !== 'backup') backup();
    return restoreProgressBackup(json);
  }
}

async function restoreProgressBackup(json) {
  const status = document.querySelector('#backupStatus');
  try {
    const backup = JSON.parse(json.replace(/^\uFEFF/, ''));
    const value = backup?.progress ?? backup;
    if (!value?.done || !value?.scores || !value?.saved || !Array.isArray(value.missed)) throw new Error('Invalid backup');
    state = readProgress(value);
    applyReadingPreferences();
    const restored = await save();
    status.textContent = restored ? 'Progress restored to this device.' : 'Progress loaded for this session. Device save is unavailable.';
    nav();
  } catch {
    status.textContent = 'Invalid backup file.';
  }
}

loadQuestionBanks();
applyReadingPreferences();
home();
document.addEventListener('keydown', event => { if (event.key === 'Escape' && closeAndroidSidebar()) event.preventDefault(); });
if (androidStudy) document.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link) return;
  const url = new URL(link.href);
  const path = url.origin === 'https://study-desk.invalid' ? url.pathname.slice(1) : '';
  if (path === 'ATLAS_SOURCES.md') {
    event.preventDefault();
    androidStudy.showMapCredits();
  }
  if (/^books\/(?:chapters\/|previous-papers\/)?[\w-]+\.pdf$/.test(path)) {
    event.preventDefault();
    androidStudy.openPdf(path);
  }
});
