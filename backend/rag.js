const STOP_WORDS = new Set([
  'yang', 'dan', 'di', 'ke', 'dari', 'ini', 'itu', 'untuk', 'dengan', 'atau',
  'pada', 'adalah', 'akan', 'dalam', 'saya', 'aku', 'materi', 'catatan'
]);

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u00c0-\u024f]+/gi, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word));
}

function termFrequency(tokens) {
  const tf = new Map();
  for (const token of tokens) tf.set(token, (tf.get(token) || 0) + 1);
  return tf;
}

function cosine(a, b) {
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (const value of a.values()) magA += value * value;
  for (const value of b.values()) magB += value * value;
  for (const [key, value] of a.entries()) dot += value * (b.get(key) || 0);
  if (!magA || !magB) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

function vectorize(tokens, idf) {
  const tf = termFrequency(tokens);
  const vec = new Map();
  for (const [term, count] of tf.entries()) vec.set(term, count * (idf.get(term) || 1));
  return vec;
}

function buildIdf(chunks) {
  const df = new Map();
  for (const chunk of chunks) {
    const unique = new Set(tokenize(chunk.text));
    for (const term of unique) df.set(term, (df.get(term) || 0) + 1);
  }
  const idf = new Map();
  for (const [term, count] of df.entries()) idf.set(term, Math.log((chunks.length + 1) / (count + 1)) + 1);
  return idf;
}

function search(query, chunks, options = {}) {
  const filtered = chunks.filter((chunk) => {
    if (options.subject && options.subject !== 'Umum') {
      return String(chunk.subject || '').toLowerCase() === String(options.subject).toLowerCase();
    }
    return true;
  });
  const pool = filtered.length ? filtered : chunks;
  const idf = buildIdf(pool);
  const queryVec = vectorize(tokenize(query), idf);
  return pool
    .map((chunk) => {
      const chunkVec = vectorize(tokenize(`${chunk.topic} ${chunk.subject} ${chunk.text}`), idf);
      return { ...chunk, similarity: Number(cosine(queryVec, chunkVec).toFixed(4)) };
    })
    .filter((chunk) => chunk.similarity > 0)
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, options.topK || 3);
}

function inferSubject(text) {
  const lower = String(text || '').toLowerCase();
  const rules = [
    ['Fisika', ['gaya', 'newton', 'massa', 'percepatan', 'energi', 'usaha']],
    ['Biologi', ['fotosintesis', 'sel', 'kloroplas', 'respirasi', 'ekosistem']],
    ['Matematika', ['integral', 'turunan', 'persamaan', 'fungsi', 'rumus']],
    ['Ekonomi', ['permintaan', 'penawaran', 'inflasi', 'pasar', 'harga']],
    ['Sejarah', ['kerajaan', 'kemerdekaan', 'kolonial', 'peristiwa']]
  ];
  for (const [subject, keywords] of rules) {
    if (keywords.some((keyword) => lower.includes(keyword))) return subject;
  }
  return 'Umum';
}

module.exports = { tokenize, search, inferSubject };
