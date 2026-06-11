const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const config = require('./config');

fs.mkdirSync(config.dataDir, { recursive: true });

const notesPath = path.join(config.dataDir, 'notes.json');
const knowledgePath = path.join(config.dataDir, 'knowledge_base.json');

function readJson(file, fallback) {
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify(fallback, null, 2));
    return fallback;
  }
  const raw = fs.readFileSync(file, 'utf8').trim();
  return raw ? JSON.parse(raw) : fallback;
}

function writeJson(file, value) {
  fs.writeFileSync(file, JSON.stringify(value, null, 2));
}

function listNotes() {
  return readJson(notesPath, []);
}

function listKnowledge() {
  return readJson(knowledgePath, []);
}

function allChunks() {
  const userChunks = listNotes().map((note) => ({
    chunk_id: `D4_${note.id}`,
    source_doc: note.title || note.topic || 'Catatan User',
    source_type: 'user_note',
    language: 'id',
    subject: note.subject || 'Umum',
    topic: note.topic || 'Catatan',
    page_number: null,
    date_added: note.created_at,
    text: [
      note.ocr_text,
      ...(note.summary || []),
      ...(note.key_terms || []),
      ...(note.todo_list || [])
    ].filter(Boolean).join(' ')
  }));
  return [...listKnowledge(), ...userChunks];
}

function saveNote(payload) {
  const notes = listNotes();
  const note = {
    id: crypto.randomUUID(),
    title: payload.title || payload.topic || 'Catatan EduAgent',
    topic: payload.topic || 'Topik tidak terdeteksi',
    subject: payload.subject || 'Umum',
    level: payload.level || 'Umum',
    question: payload.question || '',
    ocr_text: payload.ocr_text || '',
    summary: payload.summary || [],
    key_terms: payload.key_terms || [],
    todo_list: payload.todo_list || [],
    evidence: payload.evidence || [],
    confidence: typeof payload.confidence === 'number' ? payload.confidence : 0,
    warning: payload.warning || '',
    created_at: new Date().toISOString()
  };
  notes.unshift(note);
  writeJson(notesPath, notes);
  return note;
}

function updateTodo(noteId, index, done) {
  const notes = listNotes();
  const note = notes.find((item) => item.id === noteId);
  if (!note) return null;
  note.todo_state = note.todo_state || {};
  note.todo_state[String(index)] = Boolean(done);
  writeJson(notesPath, notes);
  return note;
}

module.exports = {
  listNotes,
  listKnowledge,
  allChunks,
  saveNote,
  updateTodo
};
