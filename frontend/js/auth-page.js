import { apiFetch, saveSession } from './api.js';
import { renderNav, showFieldErrors, showMessage } from './ui.js';

renderNav();

const form = document.querySelector('#auth-form');
const submit = form.querySelector('[type="submit"]');
const notice = document.querySelector('#auth-status');
const isRegister = document.body.dataset.page === 'register';
const params = new URLSearchParams(window.location.search);
const notices = {
  required: 'Masuk dengan akun creator untuk membuka Creator Studio.',
  forbidden: 'Akses Creator Studio ditolak untuk akun user. Masuk dengan akun creator.',
  expired: 'Sesi berakhir atau token tidak valid. Silakan masuk kembali.',
  logout: 'Kamu sudah keluar dari FlipPlay.',
  registered: 'Pendaftaran berhasil. Silakan masuk dengan akun baru.',
};
const reason = params.get('reason');
if (Object.hasOwn(notices, reason)) {
  const kind = ['forbidden', 'expired'].includes(reason) ? 'error' : 'info';
  showMessage(notice, notices[reason], kind);
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  submit.disabled = true;
  form.setAttribute('aria-busy', 'true');
  showFieldErrors(form);
  showMessage(notice, isRegister ? 'Mendaftarkan akun…' : 'Memeriksa akun…');
  const payload = Object.fromEntries(new FormData(form));
  payload.email = payload.email.trim();

  try {
    if (isRegister) {
      payload.name = payload.name.trim();
      await apiFetch('/auth/register', { method: 'POST', body: payload });
      window.location.replace('./login.html?reason=registered');
      return;
    }

    const { token, user } = await apiFetch('/auth/login', { method: 'POST', body: payload });
    saveSession({ token, user });
    const studio = params.get('next') === 'studio' && user.role === 'creator';
    window.location.replace(studio ? './creator-studio.html' : './index.html#vibe-section');
  } catch (error) {
    showMessage(notice, error.message, 'error');
    showFieldErrors(form, error.fields);
  } finally {
    submit.disabled = false;
    form.setAttribute('aria-busy', 'false');
  }
});
