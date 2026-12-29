import { apiFetch, goToLogin, readSession, saveSession } from './api.js';
import { coverImage, renderNav, showFieldErrors, showMessage } from './ui.js';

const STUDIO_MEDIA = '/creator-studio/media';
const studio = document.querySelector('#studio-content');
const guardStatus = document.querySelector('#guard-status');
const retryAccess = document.querySelector('#retry-access');
const form = document.querySelector('#media-form');
const formStatus = document.querySelector('#form-status');
const editorTitle = document.querySelector('#editor-title');
const saveButton = document.querySelector('#save-media');
const cancelEdit = document.querySelector('#cancel-edit');
const savedLink = document.querySelector('#saved-link');
const currentCover = document.querySelector('#current-cover');
const list = document.querySelector('#media-list');
const listStatus = document.querySelector('#list-status');
const deleteStatus = document.querySelector('#delete-status');
const retryList = document.querySelector('#retry-list');
const pagination = document.querySelector('#studio-pagination');
const previous = document.querySelector('#studio-prev');
const next = document.querySelector('#studio-next');
let editId = null;
let page = 1;
let busy = false;

function setBusy(value) {
  busy = value;
  saveButton.disabled = value;
  cancelEdit.disabled = value;
  retryList.disabled = value;
  for (const button of list.querySelectorAll('button')) button.disabled = value;
  previous.disabled = value || page <= 1;
  next.disabled = value || next.dataset.last === String(page);
}

function resetEditor() {
  editId = null;
  form.reset();
  showFieldErrors(form);
  showMessage(formStatus, '');
  savedLink.hidden = true;
  currentCover.replaceChildren();
  currentCover.hidden = true;
  cancelEdit.hidden = true;
  editorTitle.textContent = 'Tambah Konten';
  saveButton.textContent = 'Simpan Konten';
}

function startEdit(media) {
  resetEditor();
  editId = media.id;
  for (const name of ['title', 'type', 'rating', 'year', 'synopsis']) {
    form.elements.namedItem(name).value = media[name];
  }
  form.elements.genres.value = media.genres.join('\n');
  if (media.cover_url) {
    currentCover.append(coverImage(media));
    currentCover.hidden = false;
  }
  editorTitle.textContent = 'Ubah Konten';
  saveButton.textContent = 'Simpan Perubahan';
  cancelEdit.hidden = false;
  form.elements.title.focus();
}

function createListItem(media) {
  const row = document.createElement('li');
  row.className = 'studio-item';
  row.innerHTML = `
    <div class="studio-item-title"><strong></strong><span class="muted"></span></div>
    <div class="form-actions">
      <button class="button button-secondary edit-item" type="button">Ubah</button>
      <button class="button button-danger delete-item" type="button">Hapus</button>
    </div>`;
  row.querySelector('strong').textContent = media.title;
  row.querySelector('.muted').textContent = `${media.type} · ${media.year}`;
  const edit = row.querySelector('.edit-item');
  const remove = row.querySelector('.delete-item');
  edit.setAttribute('aria-label', `Ubah ${media.title}`);
  remove.setAttribute('aria-label', `Hapus ${media.title}`);
  edit.addEventListener('click', () => startEdit(media));
  remove.addEventListener('click', () => removeMedia(media));
  return row;
}

async function loadList() {
  list.setAttribute('aria-busy', 'true');
  pagination.hidden = true;
  retryList.hidden = true;
  showMessage(listStatus, 'Memuat daftar konten…');
  try {
    let result = await apiFetch(`${STUDIO_MEDIA}?page=${page}`, { auth: true });
    if (page > result.meta.last_page) {
      page = result.meta.last_page;
      result = await apiFetch(`${STUDIO_MEDIA}?page=${page}`, { auth: true });
    }
    const { data, meta } = result;
    list.replaceChildren(...data.map(createListItem));
    showMessage(listStatus, data.length ? '' : 'Belum ada konten.');
    document.querySelector('#studio-page').textContent = `Halaman ${page} dari ${meta.last_page}`;
    next.dataset.last = meta.last_page;
    pagination.hidden = meta.last_page < 2;
  } catch (error) {
    list.replaceChildren();
    showMessage(listStatus, error.message, 'error');
    retryList.hidden = error.status === 401;
  } finally {
    list.setAttribute('aria-busy', 'false');
  }
}

async function refreshList() {
  setBusy(true);
  try {
    await loadList();
  } finally {
    setBusy(false);
  }
}

async function removeMedia(media) {
  if (busy || !window.confirm(`Hapus “${media.title}” dari katalog?`)) return;
  setBusy(true);
  showMessage(deleteStatus, 'Menghapus konten…');
  try {
    await apiFetch(`${STUDIO_MEDIA}/${media.id}`, { method: 'DELETE', auth: true });
    if (editId === media.id) resetEditor();
    if (savedLink.dataset.mediaId === String(media.id)) savedLink.hidden = true;
    showMessage(deleteStatus, 'Konten berhasil dihapus.', 'success');
    await loadList();
  } catch (error) {
    showMessage(deleteStatus, error.message, 'error');
  } finally {
    setBusy(false);
  }
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (busy) return;
  setBusy(true);
  form.setAttribute('aria-busy', 'true');
  savedLink.hidden = true;
  showFieldErrors(form);
  showMessage(formStatus, 'Menyimpan konten…');

  const data = new FormData(form);
  const cover = data.get('cover');
  if (!cover.size) data.delete('cover');
  const genres = data.get('genres').split(/\r?\n/).map(genre => genre.trim()).filter(Boolean);
  data.delete('genres');
  for (const genre of genres) data.append('genres[]', genre);
  // PHP membaca multipart POST; Laravel mengarahkan _method ke route PATCH.
  if (editId !== null) data.set('_method', 'PATCH');
  const endpoint = editId === null ? STUDIO_MEDIA : `${STUDIO_MEDIA}/${editId}`;

  try {
    const { data: media } = await apiFetch(endpoint, { method: 'POST', body: data, auth: true });
    const message = editId === null ? 'Konten berhasil ditambahkan.' : 'Perubahan berhasil disimpan.';
    resetEditor();
    showMessage(formStatus, message, 'success');
    const params = new URLSearchParams({ search: media.title });
    savedLink.href = `./index.html?${params}#vibe-section`;
    savedLink.dataset.mediaId = media.id;
    savedLink.hidden = false;
    await loadList();
  } catch (error) {
    showMessage(formStatus, error.message, 'error');
    showFieldErrors(form, error.fields);
  } finally {
    form.setAttribute('aria-busy', 'false');
    setBusy(false);
  }
});

cancelEdit.addEventListener('click', resetEditor);
retryList.addEventListener('click', refreshList);
previous.addEventListener('click', () => {
  page -= 1;
  refreshList();
});
next.addEventListener('click', () => {
  page += 1;
  refreshList();
});

async function checkCreatorAccess() {
  retryAccess.hidden = true;
  studio.hidden = true;
  showMessage(guardStatus, 'Memeriksa akses Creator Studio…');
  const session = readSession();
  if (!session) {
    goToLogin('required', true);
    return;
  }
  try {
    const { user } = await apiFetch('/auth/me', { auth: true });
    // Gunakan role dari API agar tampilan mengikuti akun yang memiliki token.
    if (readSession()?.token !== session.token) return checkCreatorAccess();
    saveSession({ token: session.token, user });
    renderNav();
    if (user.role !== 'creator') {
      goToLogin('forbidden', true);
      return;
    }
    showMessage(guardStatus, '');
    studio.hidden = false;
    await refreshList();
  } catch (error) {
    showMessage(guardStatus, error.message, 'error');
    retryAccess.hidden = error.status === 401;
  }
}

retryAccess.addEventListener('click', checkCreatorAccess);
renderNav();
checkCreatorAccess();
window.addEventListener('pageshow', event => {
  if (event.persisted) checkCreatorAccess();
});
