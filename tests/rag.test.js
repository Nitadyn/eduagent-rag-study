const test = require('node:test');
const assert = require('node:assert/strict');
const rag = require('../backend/rag');

test('semantic search ranks relevant Newton chunk', () => {
  const chunks = [
    { chunk_id: 'a', subject: 'Fisika', topic: 'Hukum Newton', text: 'Gaya massa percepatan F sama dengan m dikali a.' },
    { chunk_id: 'b', subject: 'Biologi', topic: 'Fotosintesis', text: 'Kloroplas menghasilkan glukosa dan oksigen.' }
  ];
  const results = rag.search('rumus gaya dan percepatan newton', chunks, { topK: 1 });
  assert.equal(results[0].chunk_id, 'a');
});

test('subject inference detects biology terms', () => {
  assert.equal(rag.inferSubject('materi kloroplas dan fotosintesis'), 'Biologi');
});
