const config = require('./config');
const { inferSubject } = require('./rag');

const OUTPUT_SCHEMA = {
  topic: 'string',
  ocr_text: 'string',
  summary: ['string'],
  key_terms: ['string'],
  todo_list: ['string'],
  confidence: 'number',
  warning: 'string',
  evidence: [{ chunk_id: 'string', source_doc: 'string' }]
};

function buildPrompt({ question, manualText, subject, level, contexts }) {
  const retrieved = contexts.map((ctx, index) => (
    `Context ${index + 1}: chunk_id=${ctx.chunk_id}; source_doc=${ctx.source_doc}; subject=${ctx.subject}; topic=${ctx.topic}; text=${ctx.text}`
  )).join('\n\n');

  return [
    'Bertindaklah sebagai EduAgent, asisten belajar cerdas untuk pelajar SMP/SMA dan mahasiswa Indonesia.',
    'Tugas: ekstrak teks yang terlihat, buat ringkasan, istilah kunci, to-do list belajar, evidence, dan confidence.',
    'Guardrail wajib: gunakan hanya teks input dan retrieved context. Jangan menebak jika teks tidak terbaca.',
    'Jika input bukan materi belajar, kembalikan warning "Gambar tidak dikenali sebagai materi belajar".',
    'Jika confidence < 0.7, beri warning agar user memverifikasi catatan asli.',
    'Balas HANYA JSON valid tanpa markdown.',
    `Schema: ${JSON.stringify(OUTPUT_SCHEMA)}`,
    `Pertanyaan user: ${question || 'Rangkum materi ini.'}`,
    `Mata pelajaran: ${subject || 'auto'}`,
    `Level: ${level || 'Umum'}`,
    `Teks manual/OCR awal: ${manualText || '(kosong, gunakan gambar jika tersedia)'}`,
    `Retrieved context:\n${retrieved || '(tidak ada context relevan)'}`
  ].join('\n\n');
}

function extractJson(text) {
  const trimmed = String(text || '').trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const match = trimmed.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('AI response is not valid JSON.');
    return JSON.parse(match[0]);
  }
}

function normalizeResponse(value, fallback = {}) {
  return {
    topic: String(value.topic || fallback.topic || 'Topik tidak terdeteksi'),
    ocr_text: String(value.ocr_text || fallback.ocr_text || fallback.manualText || ''),
    summary: Array.isArray(value.summary) ? value.summary.slice(0, 7).map(String) : [],
    key_terms: Array.isArray(value.key_terms) ? value.key_terms.slice(0, 8).map(String) : [],
    todo_list: Array.isArray(value.todo_list) ? value.todo_list.slice(0, 6).map(String) : [],
    confidence: Math.max(0, Math.min(1, Number(value.confidence || fallback.confidence || 0))),
    warning: String(value.warning || ''),
    evidence: Array.isArray(value.evidence) ? value.evidence.map((item) => ({
      chunk_id: String(item.chunk_id || ''),
      source_doc: String(item.source_doc || '')
    })).filter((item) => item.chunk_id) : []
  };
}

function localAnalyze({ manualText, question, subject, contexts }) {
  const text = String(manualText || '').trim();
  if (!text) {
    return normalizeResponse({
      topic: 'Teks tidak terbaca',
      ocr_text: '',
      summary: [],
      key_terms: [],
      todo_list: [],
      confidence: 0.2,
      warning: 'Teks tidak terbaca. Isi teks manual atau aktifkan GEMINI_API_KEY untuk OCR gambar.'
    });
  }

  const sentences = text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+|\n+/)
    .map((item) => item.trim())
    .filter(Boolean);
  const chosenSubject = subject && subject !== 'Umum' ? subject : inferSubject(`${question} ${text}`);
  const terms = Array.from(new Set(
    text.match(/\b[A-ZÀ-Ý]?[a-zà-ÿ0-9]{5,}\b/g) || []
  )).slice(0, 6);

  const summary = (sentences.length ? sentences : [text])
    .slice(0, 5)
    .map((sentence) => sentence.length > 120 ? sentence.slice(0, 117).trim() + '...' : sentence);

  return normalizeResponse({
    topic: contexts[0]?.topic || chosenSubject,
    ocr_text: text,
    summary,
    key_terms: terms,
    todo_list: [
      `Tinjau ulang ${summary[0] || 'materi utama'} selama 20 menit`,
      `Buat 3 pertanyaan latihan tentang ${contexts[0]?.topic || chosenSubject}`,
      'Tandai bagian yang belum dipahami untuk ditanyakan'
    ],
    confidence: contexts.length ? 0.78 : 0.65,
    warning: contexts.length ? '' : 'Hasil demo lokal tidak memakai OCR/LLM. Aktifkan GEMINI_API_KEY untuk analisis gambar penuh.',
    evidence: contexts.map((ctx) => ({ chunk_id: ctx.chunk_id, source_doc: ctx.source_doc }))
  }, { manualText: text });
}

async function callGemini({ prompt, imageBase64, mimeType }) {
  if (!config.geminiApiKey) throw new Error('GEMINI_API_KEY is not configured.');
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${config.geminiModel}:generateContent?key=${encodeURIComponent(config.geminiApiKey)}`;
  const parts = [{ text: prompt }];
  if (imageBase64 && mimeType) {
    parts.push({
      inline_data: {
        mime_type: mimeType,
        data: imageBase64.replace(/^data:[^,]+,/, '')
      }
    });
  }
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json'
      }
    })
  });
  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Gemini API failed: ${response.status} ${details.slice(0, 300)}`);
  }
  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('\n') || '';
  return normalizeResponse(extractJson(text));
}

async function analyze(payload, contexts) {
  const prompt = buildPrompt({ ...payload, contexts });
  if (config.geminiApiKey) {
    return callGemini({ prompt, imageBase64: payload.imageBase64, mimeType: payload.mimeType });
  }
  return localAnalyze({ ...payload, contexts });
}

module.exports = {
  analyze,
  buildPrompt,
  localAnalyze,
  normalizeResponse
};
