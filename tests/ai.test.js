const test = require('node:test');
const assert = require('node:assert/strict');
const ai = require('../backend/ai');

test('local analyzer returns structured output', () => {
  const result = ai.localAnalyze({
    manualText: 'Fotosintesis terjadi di kloroplas dan menghasilkan oksigen.',
    contexts: [{ chunk_id: 'D1_bio', source_doc: 'Biologi', topic: 'Fotosintesis' }]
  });
  assert.equal(result.topic, 'Fotosintesis');
  assert.ok(Array.isArray(result.summary));
  assert.ok(result.evidence[0].chunk_id);
});
