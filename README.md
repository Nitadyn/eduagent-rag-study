# EduAgent - Intelligent Study Note Organizer

EduAgent adalah aplikasi full-stack AI untuk membantu pelajar SMP, SMA, dan mahasiswa Indonesia mengubah foto atau teks catatan belajar menjadi ringkasan, istilah kunci, to-do list, confidence score, dan evidence berbasis RAG.

## Fitur Utama

- Frontend web responsif untuk upload gambar dan input teks.
- Backend Node.js sebagai API server dan proxy API key.
- Integrasi Google Gemini untuk OCR/multimodal analysis jika `GEMINI_API_KEY` tersedia.
- Mode demo lokal untuk analisis teks tanpa API key.
- Semantic retrieval berbasis TF-IDF dari knowledge base dan catatan user.
- Database JSON lokal.
- Riwayat catatan dan checklist to-do list.
- Guardrail hallucination, confidence rendah, input tidak valid, dan output JSON.
- Logging dan automated test.

## Instalasi

```bash
npm install
```

Project ini tidak memakai dependency eksternal, sehingga install hanya menyiapkan metadata npm.

Di PowerShell Windows, gunakan `npm.cmd install` jika `npm.ps1` diblokir oleh execution policy.

## Konfigurasi API Key

```bash
cp .env.example .env
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Isi `GEMINI_API_KEY` dengan API key resmi dari Google AI Studio. API key disimpan di backend dan tidak pernah dikirim ke frontend.

## Menjalankan Project

```bash
npm start
```

Buka browser:

```text
http://localhost:3000
```

Jika port 3000 sudah dipakai:

```powershell
$env:PORT=3100; npm.cmd start
```

## Menjalankan Backend

```bash
npm run backend
```

PowerShell Windows:

```powershell
npm.cmd run backend
```

## Menjalankan Frontend

Frontend disajikan oleh backend yang sama:

```bash
npm run frontend
```

PowerShell Windows:

```powershell
npm.cmd run frontend
```

## Menjalankan Database

Tidak ada database service terpisah. File database dibuat otomatis:

```text
data/notes.json
```

## Testing

```bash
npm test
```

PowerShell Windows:

```powershell
npm.cmd test
```

## Contoh Penggunaan

1. Buka `http://localhost:3000`.
2. Isi pertanyaan: `Tolong rangkum materi ini dan buatkan to-do list belajar.`
3. Pilih mata pelajaran dan level.
4. Upload foto materi atau isi teks manual.
5. Klik `Analisis Materi`.
6. Lihat ringkasan, istilah kunci, to-do list, evidence, dan confidence.

## Deployment

1. Pastikan Node.js 18+ tersedia di server.
2. Upload seluruh folder project.
3. Buat `.env` dari `.env.example`.
4. Jalankan:

```bash
npm start
```

Untuk production, jalankan di belakang reverse proxy seperti Nginx dan set `PORT` sesuai environment hosting.

## Dokumentasi

- Analisis requirement: `docs/ANALYSIS.md`
- Instalasi detail: `INSTALLATION.md`
- Requirement mapping: `REQUIREMENTS.md`
- Struktur folder: `PROJECT_STRUCTURE.md`
