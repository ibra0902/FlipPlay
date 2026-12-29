# FlipPlay · Proyek Pemrograman Web - Persiapan UAP

Frontend JavaScript Modul 2 terhubung ke REST API Laravel 12 dari Demo Modul 5. Katalog, pencarian judul, filter jenis, dan filter Aura menggunakan data dari Laravel. Creator Studio mengelola konten dan cover di database yang sama.

## Jalankan di VS Code dan Laragon

Butuh **PHP 8.2 atau lebih baru**, Composer, serta MySQL dari Laragon. Gunakan terminal Laragon atau pastikan perintah `php` dan `composer` tersedia di terminal VS Code. Aktifkan ekstensi PHP `pdo_mysql`. Gunakan Chrome atau Edge versi modern. Postman Desktop dipakai untuk pengujian API.

### 1. Backend

1. Ekstrak ZIP, lalu buka folder **FlipPlay-Demo-Modul-6** di VS Code. Folder ini berisi `artisan` dan `frontend`.
2. Nyalakan MySQL di Laragon. Pengaturan bawaan memakai database `flipplay_modul5`, user `root`, dan port `3306`. Jika database itu belum ada, buat melalui HeidiSQL. Jika memakai database bernama lain, sesuaikan `DB_DATABASE` di langkah berikutnya.
3. Jika belum ada `.env`, salin `.env.example` menggunakan PowerShell. Di Terminal Laragon berbasis CMD, perintahnya `copy .env.example .env`.

```powershell
Copy-Item .env.example .env
composer install
php artisan key:generate
php artisan jwt:secret
php artisan config:clear
php artisan migrate --seed
php artisan storage:link
php artisan serve --host=127.0.0.1 --port=8000
```

Jalankan `key:generate` dan `jwt:secret` saat nilai terkait di `.env` masih kosong. Jika memakai kembali `.env` dari Modul 5, gunakan koneksi database dan kedua key yang sudah ada. Jalankan `storage:link` sekali per folder proyek. Jika Windows menolak membuat symbolic link, jalankan terminal sebagai Administrator atau aktifkan Developer Mode, lalu ulangi perintah tersebut. Jika proyek sebelumnya sudah memiliki cover, salin juga berkas dari `storage/app/public/covers` agar path pada database yang digunakan kembali masih bisa diakses.

Untuk alternatif lokal dengan SQLite, set `DB_CONNECTION=sqlite` dan hapus pengaturan `DB_HOST` sampai `DB_PASSWORD` dari `.env`. Laravel menggunakan berkas kosong `database/database.sqlite` dalam ZIP. Aktifkan `pdo_sqlite`, kemudian jalankan langkah Artisan yang sama.

### 2. Frontend

Buka terminal kedua dari folder yang sama. Biarkan terminal backend tetap berjalan.

```powershell
php -S 127.0.0.1:5173 -t frontend
```

Buka **http://127.0.0.1:5173/**. CSS Tailwind sudah dikompilasi di `frontend/output.css`. Frontend bisa dijalankan langsung tanpa instalasi npm.

### Akun demo lokal

| Role | Email | Kata sandi |
|---|---|---|
| `user` | `flipplay@example.test` | `demo-password-local-only` |
| `creator` | `creator@flipplay.test` | `CreatorDemo123!` |

Akun dibuat oleh `php artisan migrate --seed` dengan konfigurasi bawaan. Kalau menggunakan database lama, kata sandi akun yang sudah ada tetap mengikuti database tersebut. Registrasi publik selalu membuat akun `user`. Untuk demo registrasi, pilih alamat email baru dengan format valid, misalnya `demo.vio@example.test`.

## Konfigurasi dan file utama

| File | Isi |
|---|---|
| `frontend/config.js` | Satu alamat API, bawaan `http://127.0.0.1:8000/api`. |
| `frontend/js/api.js` | `apiFetch`, token JWT, JSON/FormData, penanganan HTTP, serta pengalihan sesi berakhir. |
| `frontend/index.html`, `frontend/script.js` | Katalog, pencarian, filter jenis dan Aura, serta pagination dari API. |
| `frontend/login.html`, `frontend/register.html`, `frontend/js/auth-page.js` | Halaman masuk dan daftar, pesan error per kolom, serta penyimpanan token dan role. |
| `frontend/creator-studio.html`, `frontend/js/studio.js` | Route guard dengan `/auth/me`, tambah, ubah, hapus, dan unggah cover. |
| `.env.example` | Contoh setelan Laravel, database, JWT, storage URL, dan CORS. |
| [API.md](API.md) | Method, endpoint, autentikasi, role, dan deskripsi. |

Jika alamat backend berubah, perbarui `frontend/config.js` dan `APP_URL` di `.env`. Jika alamat frontend berubah, tambahkan origin lengkapnya ke `CORS_ALLOWED_ORIGINS` di `.env`, lalu jalankan `php artisan config:clear` dan mulai ulang server. Untuk file gambar, pastikan `APP_URL` sesuai alamat backend dan `public/storage` sudah tertaut. Jika upload file melebihi batas PHP sebelum mencapai validasi Laravel, cek `php --ini`. Untuk uji file di atas 2 MB, set `upload_max_filesize = 4M` dan `post_max_size = 8M`, lalu mulai ulang server backend.

## Alur presentasi dan cek rubrik (halaman 30)

| Rubrik Demo | Langkah verifikasi |
|---|---|
| **Autentikasi (10)** | Daftar dengan email baru, login, lalu cek key `flipplay.session` di DevTools → Application → Local Storage. Objek menyimpan `token` dan `user.role`. Klik **Keluar** dan cek key sudah hilang. |
| **Role dan akses halaman (10)** | Masuk sebagai `user`. Menu Creator Studio tersembunyi. Buka `http://127.0.0.1:5173/creator-studio.html` secara langsung, lalu lihat pesan akses ditolak dan pengalihan ke login. Login sebagai `creator` dan cek menu muncul. Di Postman, jalankan request **09** dengan token user untuk melihat HTTP 403 dari backend. |
| **Integrasi data (10)** | Pada Creator Studio, tambah judul yang unik lalu buka **Lihat konten di katalog**. Ubah judul atau rating, lalu cek hasilnya di katalog. Hapus konten uji setelah selesai. |
| **Upload file (10)** | Saat menambah konten, pilih `postman/fixtures/cover.png`. Buka hasil di katalog dan cek gambar dimuat dari `cover_url`. Di DevTools Network, request simpan memakai `multipart/form-data`. |
| **Loading dan error (10)** | Tambah konten dengan judul kosong untuk menampilkan error 422 di bawah input. Aktifkan throttling DevTools untuk melihat indikator proses dan tombol submit nonaktif. Saat Studio masih terbuka, hapus key `flipplay.session` lewat DevTools dan coba simpan lagi. Request protected mendapat 401, lalu halaman login menampilkan pesan sesi berakhir. |
| **Konfigurasi dan dokumentasi (10)** | Tunjukkan base URL, `.env.example`, README, tabel API, dan Postman Collection. |

Contoh konten untuk presentasi: judul **Orbit Senja**, jenis **Anime**, genre **Adventure** dan **Fantasy** (satu per baris), rating **8.4**, tahun **2026**, sinopsis **Seorang pilot menjelajahi kota-kota terapung.** Gunakan judul baru jika data itu sudah pernah disimpan.

## Postman

Import [FlipPlay_Demo_Modul_5.postman_collection.json](postman/FlipPlay_Demo_Modul_5.postman_collection.json). Collection ini menguji API yang digunakan Demo Modul 6. Set `base_url` ke `http://127.0.0.1:8000` dan sesuaikan variabel akun creator jika kamu mengubahnya. Jalankan berurutan supaya ID dan token dari respons tersimpan ke variabel. Lampirkan file lokal dari `postman/fixtures` pada request upload. Rincian ada di [panduan Postman Modul 5](PANDUAN_DEMO.md).

Untuk melihat efek logout pada backend, request **31** mengakhiri sesi user dan **32** memeriksa bahwa token lamanya menerima 401. Request **33–34** menguji alur yang sama untuk creator. Kalau mendapat 429 karena beberapa percobaan login/registrasi cepat, tunggu satu menit.

Tes Laravel bawaan Modul 5 bisa dijalankan dengan `php artisan test` menggunakan ekstensi `pdo_sqlite`. Tes tersebut memakai SQLite in-memory terpisah dari database demo.

