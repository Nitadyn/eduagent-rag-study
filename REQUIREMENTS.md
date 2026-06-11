# REQUIREMENTS

## Software

- Node.js 18 atau lebih baru.
- Browser modern.
- Opsional: Google AI Studio API key untuk Gemini Vision/Text.

## Environment Variable

Lihat `.env.example`.

- `GEMINI_API_KEY`: API key resmi Google AI Studio.
- `GEMINI_MODEL`: default `gemini-1.5-flash`.
- `PORT`: default `3000`.
- `DATA_DIR`: default `./data`.
- `LOG_DIR`: default `./logs`.
- `MIN_CONFIDENCE`: default `0.7`.

## Functional Requirement Mapping

| Requirement | Implementasi |
| --- | --- |
| Upload foto materi | `public/index.html`, `public/app.js` |
| Input teks manual | `public/app.js`, `POST /api/analyze` |
| Backend proxy API key | `backend/ai.js`, `backend/config.js` |
| JSON structured output | `backend/ai.js` |
| RAG semantic retrieval | `backend/rag.js`, `data/knowledge_base.json` |
| Evidence chunk | `backend/server.js` |
| Confidence warning | `backend/server.js` |
| Catatan historis | `backend/db.js`, `data/notes.json` |
| Search catatan | `GET /api/search` |
| Logging | `backend/logger.js` |
| Error handling | `backend/server.js` |
| Testing | `tests/*.test.js` |
