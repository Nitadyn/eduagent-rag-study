const form = document.querySelector('#analyzeForm');
const resultArea = document.querySelector('#resultArea');
const notesList = document.querySelector('#notesList');
const searchResults = document.querySelector('#searchResults');
const formMessage = document.querySelector('#formMessage');
const submitBtn = document.querySelector('#submitBtn');
const imageInput = document.querySelector('#imageInput');
const fileName = document.querySelector('#fileName');

let currentImage = null;

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Request gagal.');
  return data;
}

function escapeHtml(value) {
  return String(value || '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  }[char]));
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function renderResult(note) {
  const confidence = Math.round((note.confidence || 0) * 100);
  resultArea.innerHTML = `
    <article class="panel resultCard">
      <header>
        <p class="eyebrow">${escapeHtml(note.subject)} / ${escapeHtml(note.level)}</p>
        <h2>${escapeHtml(note.topic)}</h2>
        <div class="metaRow">
          <span class="badge">Confidence ${confidence}%</span>
          <span class="badge">${new Date(note.created_at).toLocaleString('id-ID')}</span>
        </div>
      </header>
      ${note.warning ? `<div class="warning">${escapeHtml(note.warning)}</div>` : ''}
      <section class="section">
        <h3>Teks OCR / Input</h3>
        <p>${escapeHtml(note.ocr_text || 'Tidak ada teks OCR.')}</p>
      </section>
      <section class="section">
        <h3>Ringkasan</h3>
        <ul>${(note.summary || []).map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
      </section>
      <section class="section">
        <h3>Istilah Kunci</h3>
        <div class="metaRow">${(note.key_terms || []).map((item) => `<span class="badge">${escapeHtml(item)}</span>`).join('')}</div>
      </section>
      <section class="section">
        <h3>To-do List</h3>
        <div>${(note.todo_list || []).map((item, index) => `
          <label class="todoItem">
            <input type="checkbox" data-note="${note.id}" data-index="${index}">
            <span>${escapeHtml(item)}</span>
          </label>
        `).join('')}</div>
      </section>
      <section class="section">
        <h3>Evidence</h3>
        <ul>${(note.evidence || []).map((item) => `<li>${escapeHtml(item.chunk_id)} - ${escapeHtml(item.source_doc)}</li>`).join('')}</ul>
      </section>
    </article>
  `;
}

function renderNotes(notes) {
  if (!notes.length) {
    notesList.innerHTML = '<p class="miniItem">Belum ada catatan tersimpan.</p>';
    return;
  }
  notesList.innerHTML = notes.slice(0, 8).map((note) => `
    <button class="miniItem secondary" data-open-note="${note.id}">
      <strong>${escapeHtml(note.topic)}</strong>
      <small>${escapeHtml(note.subject)} / Confidence ${Math.round((note.confidence || 0) * 100)}%</small>
    </button>
  `).join('');
  notesList.querySelectorAll('[data-open-note]').forEach((button) => {
    button.addEventListener('click', () => {
      const note = notes.find((item) => item.id === button.dataset.openNote);
      if (note) renderResult(note);
    });
  });
}

async function loadNotes() {
  const data = await api('/api/notes');
  renderNotes(data.notes || []);
}

async function checkHealth() {
  const status = document.querySelector('#apiStatus');
  try {
    const data = await api('/api/health');
    status.textContent = data.gemini_configured ? `Gemini aktif: ${data.model}` : 'Mode demo lokal';
  } catch {
    status.textContent = 'Backend tidak terhubung';
  }
}

imageInput.addEventListener('change', async () => {
  const file = imageInput.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    formMessage.textContent = 'File harus berupa gambar.';
    imageInput.value = '';
    return;
  }
  currentImage = {
    mimeType: file.type,
    imageBase64: await readFileAsDataUrl(file)
  };
  fileName.textContent = `${file.name} (${Math.round(file.size / 1024)} KB)`;
});

document.querySelector('#sampleBtn').addEventListener('click', () => {
  document.querySelector('#manualText').value = 'Fotosintesis adalah proses tumbuhan membuat glukosa dengan bantuan cahaya matahari, karbon dioksida, dan air. Proses ini terjadi di kloroplas. Hasil fotosintesis adalah glukosa dan oksigen.';
  document.querySelector('#subject').value = 'Biologi';
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  formMessage.textContent = '';
  submitBtn.disabled = true;
  submitBtn.textContent = 'Memproses...';
  try {
    const payload = {
      question: document.querySelector('#question').value.trim(),
      subject: document.querySelector('#subject').value,
      level: document.querySelector('#level').value,
      manualText: document.querySelector('#manualText').value.trim(),
      ...(currentImage || {})
    };
    const data = await api('/api/analyze', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    renderResult(data.result);
    await loadNotes();
  } catch (error) {
    formMessage.textContent = error.message;
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Analisis Materi';
  }
});

document.querySelector('#searchBtn').addEventListener('click', async () => {
  const q = document.querySelector('#searchInput').value.trim();
  if (!q) return;
  const data = await api(`/api/search?q=${encodeURIComponent(q)}`);
  searchResults.innerHTML = (data.results || []).map((item) => `
    <div class="miniItem">
      <strong>${escapeHtml(item.topic)}</strong>
      <small>${escapeHtml(item.chunk_id)} / similarity ${item.similarity}</small>
    </div>
  `).join('') || '<p class="miniItem">Tidak ada hasil relevan.</p>';
});

resultArea.addEventListener('change', async (event) => {
  if (!event.target.matches('[data-note]')) return;
  await api(`/api/notes/${event.target.dataset.note}`, {
    method: 'PATCH',
    body: JSON.stringify({
      index: Number(event.target.dataset.index),
      done: event.target.checked
    })
  });
});

checkHealth();
loadNotes();
