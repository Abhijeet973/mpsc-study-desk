const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const host = '127.0.0.1';
const port = Number(process.env.MPSC_STUDY_PORT || 47831);
const origin = `http://${host}:${port}`;
const directory = path.resolve(process.env.MPSC_STUDY_DATA_DIR || path.join(__dirname, 'userdata'));
const progressPath = path.join(directory, 'progress.json');
const tempPath = path.join(directory, 'progress.pending.json');
const token = randomUUID();
const assets = new Set(['index.html', 'data.js', 'textbook.js', 'textbook-questions.js', 'reader.js',
  'reader.css', 'exams.js', 'app.js', 'atlas.js', 'atlas.css', 'atlas-boundaries.js', 'atlas-data.js',
  'ATLAS_SOURCES.md', 'ATLAS_DISTRICT_LICENSE.txt']);
const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8', '.pdf':'application/pdf', '.md':'text/plain; charset=utf-8',
  '.txt':'text/plain; charset=utf-8' };

function isProgress(value) {
  return value && typeof value === 'object' &&
    ['done', 'scores', 'saved'].every(key => value[key] && typeof value[key] === 'object' && !Array.isArray(value[key])) &&
    Array.isArray(value.missed);
}

function readProgressFile() {
  try {
    const saved = JSON.parse(fs.readFileSync(progressPath, 'utf8'));
    if (!Number.isSafeInteger(saved.revision) || saved.revision < 1 || !isProgress(saved.progress)) {
      throw new Error('The progress file is invalid.');
    }
    return saved;
  } catch (error) {
    if (error.code === 'ENOENT') return { progress:null, revision:0 };
    throw error;
  }
}

function json(response, code, value) {
  response.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(value));
}

async function storeProgress(request, response) {
  if (request.headers.origin !== origin || request.headers['x-mpsc-session'] !== token ||
      request.headers['content-type'] !== 'application/json') {
    return json(response, 403, { error:'Only the local Study Desk can save progress.' });
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 25 * 1024 * 1024) return json(response, 413, { error:'The progress file is too large.' });
    chunks.push(chunk);
  }
  let incoming;
  try {
    incoming = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return json(response, 400, { error:'Invalid progress data.' });
  }
  if (!isProgress(incoming?.progress)) return json(response, 400, { error:'Invalid progress data.' });
  const previous = readProgressFile();
  if (previous.revision !== incoming.revision) {
    return json(response, 409, { error:'Progress changed in another tab. Export this tab’s progress or reopen the app.' });
  }
  const saved = { progress:incoming.progress, revision:previous.revision + 1 };
  fs.mkdirSync(directory, { recursive:true });
  const file = fs.openSync(tempPath, 'w');
  try {
    fs.writeFileSync(file, JSON.stringify(saved));
    fs.fsyncSync(file);
  } finally {
    fs.closeSync(file);
  }
  fs.renameSync(tempPath, progressPath);
  return json(response, 200, { revision:saved.revision });
}

const server = http.createServer(async (request, response) => {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  if (request.headers.host !== `${host}:${port}`) return json(response, 403, { error:'Local access only.' });
  try {
    const route = new URL(request.url, origin).pathname;
    if (route === '/api/progress' && request.method === 'POST') return await storeProgress(request, response);
    if (request.method !== 'GET' && request.method !== 'HEAD') return json(response, 405, { error:'Method unavailable.' });
    if (route === '/api/health') return json(response, 200, { app:'MPSC Study Desk' });
    if (route === '/device-progress.js') {
      let initial;
      try {
        initial = { ...readProgressFile(), token };
      } catch (error) {
        initial = { error:`Could not open the progress file. ${error.message}` };
      }
      response.writeHead(200, { 'Content-Type':types['.js'], 'Cache-Control':'no-store' });
      return response.end(`window.MPSC_DEVICE_PROGRESS=${JSON.stringify(initial)};`);
    }
    const file = route === '/' ? 'index.html' : route.slice(1);
    if (!assets.has(file) && !/^books\/(?:chapters\/|previous-papers\/)?[A-Za-z0-9_-]+\.pdf$/.test(file)) {
      return json(response, 404, { error:'File unavailable.' });
    }
    const source = path.join(__dirname, file);
    if (!fs.existsSync(source)) return json(response, 404, { error:'File unavailable.' });
    response.writeHead(200, { 'Content-Type':types[path.extname(source)], 'Content-Length':fs.statSync(source).size });
    if (request.method === 'HEAD') return response.end();
    fs.createReadStream(source).on('error', () => response.destroy()).pipe(response);
  } catch (error) {
    console.error(error);
    if (!response.headersSent) json(response, 500, { error:'Could not access the Study Desk files.' });
    else response.destroy();
  }
});

server.listen(port, host, () => console.log(`MPSC Study Desk listening at ${origin}`));
