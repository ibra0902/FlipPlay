import { apiFetch, clearSession, readSession } from './api.js';

export function showMessage(node, message, kind = 'info') {
  node.dataset.kind = kind;
  node.textContent = message;
  node.hidden = !message;
}

export function showFieldErrors(form, errors = {}) {
  const messages = new Map();
  for (const [key, values] of Object.entries(errors)) {
    const field = key.split('.')[0];
    const target = key === 'password_confirmation' && !form.elements.namedItem(key) ? 'password' : field;
    messages.set(target, (messages.get(target) || []).concat(values));
  }

  let firstInvalid = null;
  for (const node of form.querySelectorAll('[data-error-for]')) {
    const field = node.dataset.errorFor;
    const issues = messages.get(field) || [];
    node.textContent = [...new Set(issues)].join(' ');
    const input = form.elements.namedItem(field);
    input.setAttribute('aria-invalid', String(issues.length > 0));
    if (issues.length && !firstInvalid) firstInvalid = input;
  }
  firstInvalid?.focus();
}

export function coverImage(media) {
  const frame = document.createElement('div');
  frame.className = 'cover-frame';
  const fallback = document.createElement('span');
  fallback.textContent = `${media.type} · Cover belum tersedia`;
  frame.append(fallback);
  if (!media.cover_url) return frame;

  let source;
  try {
    source = new URL(media.cover_url);
  } catch {
    return frame;
  }
  if (source.protocol !== 'http:' && source.protocol !== 'https:') return frame;

  const image = document.createElement('img');
  image.alt = `Cover ${media.title}`;
  image.hidden = true;
  image.addEventListener('load', () => {
    image.hidden = false;
    fallback.hidden = true;
  });
  image.addEventListener('error', () => {
    fallback.textContent = 'Cover gagal dimuat';
  });
  image.src = source.href;
  frame.append(image);
  return frame;
}

export function renderNav() {
  const header = document.querySelector('#site-header');
  header.innerHTML = `
    <nav class="app-nav" aria-label="Navigasi utama">
      <a class="brand" href="./index.html">Flip<span>Play</span></a>
      <div class="nav-links">
        <a href="./index.html#vibe-section">Katalog</a>
        <a id="nav-studio" href="./creator-studio.html" hidden>Creator Studio</a>
      </div>
      <div class="nav-account">
        <span id="nav-profile" class="muted" hidden></span>
        <a id="nav-login" class="button button-primary" href="./login.html">Masuk</a>
        <button id="nav-logout" class="button button-secondary" type="button" hidden>Keluar</button>
      </div>
    </nav>
    <p id="nav-status" class="notice nav-status" role="status" hidden></p>`;

  const session = readSession();
  const profile = header.querySelector('#nav-profile');
  const logout = header.querySelector('#nav-logout');
  const notice = header.querySelector('#nav-status');
  profile.hidden = !session;
  profile.textContent = session ? `${session.user.name} · ${session.user.role}` : '';
  header.querySelector('#nav-login').hidden = Boolean(session);
  header.querySelector('#nav-studio').hidden = session?.user.role !== 'creator';
  logout.hidden = !session;

  logout.addEventListener('click', async () => {
    logout.disabled = true;
    logout.textContent = 'Keluar…';
    showMessage(notice, 'Mengakhiri sesi…');
    try {
      await apiFetch('/auth/logout', { method: 'POST', auth: true });
      clearSession();
      window.location.replace('./login.html?reason=logout');
    } catch (error) {
      if (error.status !== 401) showMessage(notice, error.message, 'error');
      logout.disabled = false;
      logout.textContent = 'Keluar';
    }
  });
}
