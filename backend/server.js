const http = require('http');
const fs = require('fs');
const path = require('path');
const config = require('./config');
const logger = require('./logger');
const db = require('./db');
const rag = require('./rag');
const ai = require('./ai');

const publicDir = path.resolve(process.cwd(), 'public');

function send(res, status, body, headers = {}) {
  const isJson = typeof body !== 'string' && !Buffer.isBuffer(body);
  const payload = isJson ? JSON.stringify(body) : body;
  res.writeHead(status, {
    'Content-Type': isJson ? 'application/json; charset=utf-8' : headers['Content-Type'] || 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers
  });
  res.end(payload);
}

function notFound(res) {
  send(res, 404, { error: 'Endpoint tidak ditemukan.' });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > config.maxJsonBytes) {
        reject(new Error('Payload terlalu besar. Maksimal 8MB.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Body harus berupa JSON valid.'));
      }
    });
    req.on('error', reject);
  });
}

function validateAnalyzePayload(payload) {
  if (!payload || typeof payload !== 'object') return 'Payload tidak valid.';
  if (!payload.manualText && !payload.imageBase64) return 'Masukkan teks catatan atau unggah gambar.';
  if (payload.manualText && String(payload.manualText).length > 20000) return 'Teks terlalu panjang.';
  if (payload.imageBase64 && !String(payload.mimeType || '').startsWith('image/')) return 'File harus berupa gambar JPG/PNG/WebP.';
  return '';
}

function serveStatic(req, res) {
  const urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const relative = urlPath === '/' ? 'index.html' : urlPath.slice(1);
  const file = path.resolve(publicDir, relative);
  if (!file.startsWith(publicDir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return false;
  const ext = path.extname(file).toLowerCase();
  const types = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg'
  };
  send(res, 200, fs.readFileSync(file), { 'Content-Type': types[ext] || 'application/octet-stream' });
  return true;
}

async function router(req, res) {
  const start = Date.now();
  const url = new URL(req.url, 'http://localhost');
  try {
    if (req.method === 'GET' && url.pathname === '/api/health') {
      return send(res, 200, {
        status: 'ok',
        app: 'EduAgent',
        gemini_configured: Boolean(config.geminiApiKey),
        model: config.geminiModel
      });
    }

    if (req.method === 'GET' && url.pathname === '/api/notes') {
      return send(res, 200, { notes: db.listNotes() });
    }

    if (req.method === 'GET' && url.pathname === '/api/search') {
      const query = url.searchParams.get('q') || '';
      const subject = url.searchParams.get('subject') || '';
      const results = rag.search(query, db.allChunks(), { subject, topK: 5 });
      return send(res, 200, { results });
    }

    if (req.method === 'POST' && url.pathname === '/api/analyze') {
      const payload = await readBody(req);
      const validation = validateAnalyzePayload(payload);
      if (validation) return send(res, 400, { error: validation });

      const retrievalQuery = [payload.question, payload.subject, payload.manualText].filter(Boolean).join(' ');
      const subject = payload.subject || rag.inferSubject(retrievalQuery);
      const contexts = rag.search(retrievalQuery, db.allChunks(), { subject, topK: 3 });
      const result = await ai.analyze({ ...payload, subject }, contexts);
      if (!result.evidence.length) {
        result.evidence = contexts.map((ctx) => ({ chunk_id: ctx.chunk_id, source_doc: ctx.source_doc }));
      }
      if (result.confidence < config.minConfidence && !result.warning) {
        result.warning = 'Hasil mungkin tidak akurat, harap verifikasi dengan catatan asli.';
      }
      const note = db.saveNote({
        ...result,
        title: result.topic,
        question: payload.question,
        subject,
        level: payload.level
      });
      logger.info('analysis completed', { note_id: note.id, ms: Date.now() - start, subject });
      return send(res, 200, { result: note, retrieved_context: contexts });
    }

    if (req.method === 'PATCH' && url.pathname.startsWith('/api/notes/')) {
      const noteId = url.pathname.split('/')[3];
      const payload = await readBody(req);
      const note = db.updateTodo(noteId, payload.index, payload.done);
      if (!note) return send(res, 404, { error: 'Catatan tidak ditemukan.' });
      return send(res, 200, { note });
    }

    if (req.method === 'GET' && serveStatic(req, res)) return;
    notFound(res);
  } catch (error) {
    logger.error('request failed', { path: url.pathname, error: error.message });
    send(res, 500, { error: error.message || 'Terjadi kesalahan server.' });
  }
}

const server = http.createServer(router);

if (require.main === module) {
  server.listen(config.port, () => {
    logger.info('EduAgent server started', { url: `http://localhost:${config.port}` });
  });
}

module.exports = { server, validateAnalyzePayload };
