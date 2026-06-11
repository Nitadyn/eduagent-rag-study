# PROJECT_STRUCTURE

```text
.
├── backend/
│   ├── ai.js          # Gemini integration, prompt, JSON normalization, local analyzer
│   ├── config.js      # .env loader and runtime config
│   ├── db.js          # JSON database for notes and knowledge chunks
│   ├── logger.js      # JSONL file logger
│   ├── rag.js         # TF-IDF semantic retrieval and subject inference
│   └── server.js      # HTTP server, API routes, static frontend serving
├── data/
│   ├── knowledge_base.json
│   └── notes.seed.json
├── docs/
│   └── ANALYSIS.md
├── logs/
│   └── eduagent.log   # generated at runtime
├── public/
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── tests/
│   ├── ai.test.js
│   ├── rag.test.js
│   └── server.test.js
├── .env.example
├── .gitignore
├── INSTALLATION.md
├── README.md
├── REQUIREMENTS.md
└── package.json
```

## API Endpoints

- `GET /api/health`
- `POST /api/analyze`
- `GET /api/notes`
- `PATCH /api/notes/:id`
- `GET /api/search?q=...&subject=...`
