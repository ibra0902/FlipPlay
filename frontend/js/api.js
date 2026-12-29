import { API_BASE_URL } from '../config.js';

export const SESSION_KEY = 'flipplay.session';

export function readSession() {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY));
    return session?.token && session.user ? session : null;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export function goToLogin(reason, returnToStudio = false) {
  const params = new URLSearchParams({ reason });
  if (returnToStudio) params.set('next', 'studio');
  window.location.replace(`./login.html?${params}`);
}

export class ApiError extends Error {
  constructor(message, status = 0, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export async function apiFetch(path, { method = 'GET', body, auth = false, signal } = {}) {
  const headers = new Headers({ Accept: 'application/json' });
  // Baca token setiap kali request dikirim, termasuk setelah perubahan lewat DevTools.
  const token = auth ? (readSession()?.token ?? null) : null;
  if (token) headers.set('Authorization', `Bearer ${token}`);

  if (body != null && !(body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
    body = JSON.stringify(body);
  }

  const timeout = AbortSignal.timeout(15000);
  const requestSignal = signal ? AbortSignal.any([signal, timeout]) : timeout;
  let response;
  let data;
  try {
    response = await fetch(`${API_BASE_URL.replace(/\/+$/, '')}${path}`, {
      method, body, headers, signal: requestSignal, cache: 'no-store',
    });

    if (response.status === 204) return null;
    if (response.headers.get('content-type')?.includes('application/json')) {
      data = await response.json();
    }
  } catch (error) {
    if (signal?.aborted) throw error;
    if (timeout.aborted) throw new ApiError('API terlalu lama merespons. Silakan coba lagi.');
    if (error instanceof SyntaxError) throw new ApiError('Respons API tidak dapat dibaca.');
    throw new ApiError('Tidak bisa terhubung ke API FlipPlay. Periksa server Laravel dan konfigurasi CORS.');
  }

  if (response.ok) {
    if (!data) throw new ApiError('Respons API tidak berbentuk JSON. Periksa alamat API.');
    return data;
  }

  if (response.status === 401 && auth) {
    // Respons dari request lama tidak boleh menghapus sesi terbaru di tab lain.
    if ((readSession()?.token ?? null) === token) {
      clearSession();
      goToLogin('expired', document.body.dataset.page === 'studio');
    }
    throw new ApiError('Sesi berakhir. Silakan masuk kembali.', 401);
  }

  const messages = {
    403: 'Akses ditolak. Tindakan ini memerlukan akun creator atau hak akses yang sesuai.',
    404: 'Data tidak ditemukan. Muat ulang daftar sebelum mencoba lagi.',
    413: 'Ukuran file terlalu besar untuk diterima server.',
    422: 'Periksa kolom yang ditandai.',
    429: 'Terlalu banyak percobaan. Tunggu sekitar satu menit, lalu coba lagi.',
  };
  const message = response.status >= 500
    ? 'Server FlipPlay mengalami gangguan. Silakan coba lagi.'
    : messages[response.status] || data?.message || 'Permintaan tidak berhasil. Silakan coba lagi.';
  throw new ApiError(message, response.status, data?.errors);
}
