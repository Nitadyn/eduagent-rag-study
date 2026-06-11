const test = require('node:test');
const assert = require('node:assert/strict');
const { validateAnalyzePayload } = require('../backend/server');

test('analyze payload requires text or image', () => {
  assert.equal(validateAnalyzePayload({}), 'Masukkan teks catatan atau unggah gambar.');
});

test('analyze payload accepts manual text', () => {
  assert.equal(validateAnalyzePayload({ manualText: 'Catatan fisika' }), '');
});
