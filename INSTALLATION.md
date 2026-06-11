# INSTALLATION

## 1. Install Dependency

Project ini tidak membutuhkan dependency npm eksternal.

```bash
npm install
```

atau:

```bash
npm run install:deps
```

Jika PowerShell Windows memblokir `npm.ps1`, gunakan:

```powershell
npm.cmd install
npm.cmd run install:deps
```

## 2. Konfigurasi API Key

Salin file environment:

```bash
cp .env.example .env
```

Di Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Isi:

```env
GEMINI_API_KEY=isi_api_key_resmi_anda
```

Cara mendapatkan API key resmi:

1. Buka Google AI Studio.
2. Login dengan akun Google.
3. Masuk ke menu API Keys.
4. Buat API key baru.
5. Salin key ke file `.env`.
6. Jangan commit `.env` ke GitHub.

## 3. Jalankan Backend dan Frontend

Backend dan frontend dijalankan oleh satu server:

```bash
npm start
```

PowerShell Windows:

```powershell
npm.cmd start
```

Buka:

```text
http://localhost:3000
```

## 4. Jalankan Test

```bash
npm test
```

PowerShell Windows:

```powershell
npm.cmd test
```

## 5. Database

Tidak perlu menjalankan database service terpisah. Data disimpan dalam file JSON lokal:

```text
data/knowledge_base.json
data/notes.json
```
