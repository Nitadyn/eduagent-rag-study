# Analisis Requirement EduAgent

## Ringkasan Project

EduAgent adalah Intelligent Study Note Organizer untuk pelajar SMP, SMA, dan mahasiswa Indonesia. Aplikasi membantu pengguna mengubah foto papan tulis, slide, modul, atau teks catatan menjadi ringkasan belajar, istilah kunci, to-do list, confidence score, dan evidence sumber retrieval.

Dokumen tugas yang dianalisis:

- `AI ASSISTANT IDEA CANVAS.pdf`
- `S01 _Tugas Sesi 01_Artificial Intelligience (AI01).pdf`
- `S02-Tugas Sesi02_Prompt Engineering and AI Safety Worksheet.pdf`
- `S03_Anita Damayanti_AI_Request_Response.pdf`
- `S04_AnitaDamayanti_Agent_Workflow_Design - Copy (2).docx`
- `S06_AnitaDamayanti_Retrieval_Semantic_Search_Plan.pdf`
- `RAG-EduAgent-Anita Damayanti.docx`

## Tujuan Project

Membangun aplikasi AI yang dapat:

1. Menerima foto atau teks materi belajar.
2. Mengekstrak/memahami teks materi.
3. Melakukan retrieval context dari knowledge base dan catatan historis.
4. Menghasilkan ringkasan terstruktur dalam Bahasa Indonesia.
5. Membuat to-do list belajar yang spesifik.
6. Menyimpan hasil sebagai catatan yang dapat dicari kembali.

## Requirement Fungsional

- Upload gambar materi belajar JPG, PNG, atau WebP.
- Input teks manual sebagai alternatif OCR.
- Form metadata: mata pelajaran, level pendidikan, dan pertanyaan user.
- Backend proxy untuk API key Gemini.
- AI output berupa JSON valid.
- Ringkasan 3-7 poin, istilah kunci, to-do list 3-6 item.
- Semantic search terhadap knowledge base dan catatan user.
- Evidence per jawaban berupa `chunk_id` dan `source_doc`.
- Riwayat catatan tersimpan.
- Checklist to-do list dapat dicentang.
- Guardrail untuk teks tidak terbaca, input non-materi, confidence rendah, dan output JSON tidak valid.

## Requirement Non-Fungsional

- API key tidak hardcode dan dibaca dari `.env`.
- Foto user tidak disimpan permanen di server.
- Error handling JSON di semua endpoint.
- Logging request penting ke file log.
- Validasi input ukuran payload, tipe gambar, dan teks.
- Aplikasi tetap bisa demo tanpa API key melalui mode analisis teks lokal.
- Struktur project rapi dan mudah dijalankan.

## Kriteria Penilaian

- Problem statement jelas.
- Prompt engineering memiliki role, task, context, format, constraints, safety.
- Structured output JSON.
- RAG workflow jelas: OCR, embedding/retrieval, augmented prompt, response, evidence.
- Guardrail hallucination dan API key safety.
- Evaluasi minimal: gambar jelas, gambar buram, input di luar domain.
- Implementasi frontend, backend, AI integration, database, API endpoint, documentation.

## Dataset dan Sumber Data

- D1 IndoSum: referensi pola ringkasan Bahasa Indonesia.
- D2 Scanned Images OCR & VLM: representasi foto/scan catatan.
- D3 Student Performance & Learning Behavior: dasar personalisasi to-do list.
- D4 Catatan user: hasil ringkasan sebelumnya untuk retrieval historis.

Dalam prototype ini, D1-D3 direpresentasikan sebagai seed chunk pada `data/knowledge_base.json`, sedangkan D4 tersimpan di `data/notes.json`.

## User Flow

1. User membuka halaman EduAgent.
2. User memasukkan pertanyaan, mata pelajaran, level, dan foto atau teks catatan.
3. Frontend mengirim JSON ke `POST /api/analyze`.
4. Backend memvalidasi payload.
5. Backend melakukan semantic search top-3 context.
6. Jika `GEMINI_API_KEY` tersedia, backend memanggil Gemini; jika tidak, backend memakai analyzer lokal untuk demo teks.
7. Backend memvalidasi/normalisasi output dan menyimpan catatan.
8. Frontend menampilkan ringkasan, istilah kunci, to-do list, evidence, confidence, dan warning.
9. User dapat mencari kembali catatan melalui semantic search.

## Arsitektur Sistem

Frontend: HTML, CSS, JavaScript statis.

Backend: Node.js HTTP server tanpa dependency eksternal.

AI Integration: Google Gemini API melalui backend proxy.

Database: JSON file lokal untuk catatan user dan knowledge base.

Retrieval: TF-IDF cosine similarity lokal sebagai vector-search ringan.

Logging: JSON lines di `logs/eduagent.log`.

## Struktur Database

`data/knowledge_base.json`

- `chunk_id`
- `source_doc`
- `source_type`
- `language`
- `subject`
- `topic`
- `page_number`
- `text`

`data/notes.json`

- `id`
- `title`
- `topic`
- `subject`
- `level`
- `question`
- `ocr_text`
- `summary`
- `key_terms`
- `todo_list`
- `todo_state`
- `evidence`
- `confidence`
- `warning`
- `created_at`

## Risiko dan Asumsi

- OCR gambar penuh membutuhkan `GEMINI_API_KEY` resmi.
- Mode tanpa API key hanya demo berbasis teks manual.
- TF-IDF lokal cukup untuk prototype akademik; produksi dapat diganti ChromaDB/Pinecone.
- Gemini model dapat berubah; nama model disediakan lewat `.env`.
- Data user disimpan lokal di workspace server, bukan multi-user production database.
