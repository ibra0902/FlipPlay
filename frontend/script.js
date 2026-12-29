// The Vibe Grid dari Modul 2 memakai katalog Laravel pada Modul 6.
import { apiFetch } from './js/api.js';
import { coverImage, renderNav } from './js/ui.js';

renderNav();

const searchInput = document.querySelector('#search-input');
const filters = document.querySelectorAll('.media-btn, .aura-btn');
const grid = document.querySelector('#vibe-grid');
const loading = document.querySelector('#loading-state');
const errorBox = document.querySelector('#error-state');
const count = document.querySelector('#results-count');
const pagination = document.querySelector('#catalog-pagination');
const previous = document.querySelector('#catalog-prev');
const next = document.querySelector('#catalog-next');
let page = 1;
let filterTimer;
let request;

searchInput.value = (new URLSearchParams(window.location.search).get('search') || '').slice(0, 255);

function createCard(media) {
  const card = document.createElement('article');
  card.className = 'catalog-card';
  // Struktur kartu statis. Nilai dari API selalu diisi sebagai teks.
  card.innerHTML = `
    <div class="card-content">
      <span class="media-type"></span>
      <h3></h3>
      <p class="card-synopsis"></p>
      <p class="card-genres muted"></p>
      <p class="card-meta"></p>
    </div>`;
  card.prepend(coverImage(media));
  card.querySelector('.media-type').textContent = media.type;
  card.querySelector('h3').textContent = media.title;
  card.querySelector('.card-synopsis').textContent = media.synopsis;
  card.querySelector('.card-genres').textContent = media.genres.join(' · ');
  card.querySelector('.card-meta').textContent = `★ ${Number(media.rating).toFixed(1)} · ${media.year}`;
  return card;
}

async function loadCatalog() {
  clearTimeout(filterTimer);
  request?.abort();
  const controller = new AbortController();
  request = controller;
  const params = new URLSearchParams({ page });
  const search = searchInput.value.trim();
  const type = document.querySelector('.media-btn[aria-pressed="true"]').dataset.media;
  const aura = document.querySelector('.aura-btn[aria-pressed="true"]').dataset.vibe;
  if (search) params.set('search', search);
  if (type) params.set('type', type);
  if (aura) params.set('aura', aura);

  grid.replaceChildren();
  grid.setAttribute('aria-busy', 'true');
  count.textContent = '';
  loading.hidden = false;
  errorBox.hidden = true;
  pagination.hidden = true;
  try {
    const { data, meta } = await apiFetch(`/media?${params}`, { signal: controller.signal });
    if (controller.signal.aborted) return;
    if (meta.current_page > meta.last_page) {
      page = meta.last_page;
      return loadCatalog();
    }

    grid.replaceChildren(...data.map(createCard));
    count.textContent = data.length ? `${meta.total} judul ditemukan` : 'Belum ada judul yang cocok.';
    pagination.hidden = meta.last_page < 2;
    document.querySelector('#catalog-page').textContent = `Halaman ${meta.current_page} dari ${meta.last_page}`;
    previous.disabled = meta.current_page <= 1;
    next.disabled = meta.current_page >= meta.last_page;
  } catch (error) {
    if (controller.signal.aborted) return;
    document.querySelector('#error-text').textContent = error.message;
    errorBox.hidden = false;
  } finally {
    if (request === controller) {
      loading.hidden = true;
      grid.setAttribute('aria-busy', 'false');
    }
  }
}

searchInput.addEventListener('input', () => {
  clearTimeout(filterTimer);
  page = 1;
  filterTimer = setTimeout(loadCatalog, 250);
});

for (const button of filters) {
  button.addEventListener('click', () => {
    const group = button.closest('[role="group"]');
    group.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    page = 1;
    loadCatalog();
  });
}

document.querySelector('#retry-catalog').addEventListener('click', loadCatalog);
previous.addEventListener('click', () => {
  page -= 1;
  loadCatalog();
});
next.addEventListener('click', () => {
  page += 1;
  loadCatalog();
});

// Saat kembali melalui tombol Back, muat ulang katalog yang mungkin berubah.
window.addEventListener('pageshow', event => {
  if (event.persisted) {
    renderNav();
    loadCatalog();
  }
});
loadCatalog();
