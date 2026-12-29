# FlipPlay — Demo Modul 5 Revisi

REST API Laravel 12 lanjutan dari FlipPlay Demo Modul 4. Katalog Anime, Manga, dan Drama menggunakan tabel media yang sama, termasuk pencarian, filter tipe dan aura, dan relasi koleksi. Modul 5 menambahkan JWT, role user dan creator, Creator Studio, serta upload cover.

Revisi ini mengikuti ketentuan Demo di halaman 44 dan rubrik di halaman 45. Empat endpoint autentikasi memakai prefix `/api/auth`. Import collection revisi saat berpindah dari paket lama.

## Jalankan di Windows

Gunakan PHP 8.2+, Composer, Postman Desktop, dan MySQL dari Laragon. Pastikan ekstensi `pdo_mysql` aktif.

1. Nyalakan MySQL di Laragon, lalu buka HeidiSQL melalui menu **Database**.
2. Jika belum ada, buat database `flipplay_modul5`. Kalau sudah menjalankan demo sebelumnya, database yang sama bisa dipakai.
3. Buka folder proyek yang berisi `artisan` di VS Code. Jika `.env` belum ada, salin dari template.

```powershell
Copy-Item .env.example .env
```

Setelan database bawaan sudah siap untuk Laragon. Jika paket revisi diekstrak ke folder baru, kamu bisa menyalin `.env` dari folder demo lama agar koneksi database dan secret tetap sama. Sesuaikan port, pengguna, dan kata sandi bila konfigurasi MySQL Laragon berbeda.

```dotenv
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=flipplay_modul5
DB_USERNAME=root
DB_PASSWORD=
```

Pasang dependensi dari folder proyek, lalu buat key hanya jika nilainya masih kosong di `.env`.

```powershell
composer install
```

```powershell
php artisan key:generate
php artisan jwt:secret
```

Lanjutkan dengan perintah berikut. Jalankan `storage:link` jika tautan `public/storage` belum ada di folder ini.

```powershell
php artisan config:clear
php artisan route:clear
php artisan migrate --seed
php artisan storage:link
php artisan route:list --path=api
php artisan serve
```

Biarkan terminal server terbuka saat menguji di Postman.

Di HeidiSQL, refresh database lalu buka tabel `users`, `media`, atau `media_user` dan pilih tab **Data**.

Untuk melanjutkan data Modul 4, backup dulu lalu arahkan proyek ke database lama dan gunakan `php artisan migrate --seed`. Dua migration baru menambah `users.role` dan `media.cover_path`, dengan nilai awal `user` dan `NULL`. Hindari `migrate:fresh` pada database yang masih dipakai.

Akun creator demo lokal dibuat oleh `CreatorSeeder`. Nilai awal di `.env.example` adalah `creator@flipplay.test` dan `CreatorDemo123!`. Untuk mengubah akun, atur `FLIPPLAY_CREATOR_EMAIL` dan `FLIPPLAY_CREATOR_PASSWORD` sebelum seeder pertama dan sesuaikan variabel collection. Seeder melewati akun creator yang sudah ada dan tidak menaikkan role akun biasa. Simpan `.env` di mesin lokal.

## Endpoint dan hak akses

| Route | Akses |
|---|---|
| `POST /api/auth/register`, `POST /api/auth/login` | Publik |
| `GET /api/media`, `GET /api/media/{media}` | Publik |
| `GET /api/auth/me`, `POST /api/auth/logout` | JWT user atau creator |
| `GET /api/users`, `GET /api/users/{user}` | JWT user atau creator |
| `GET/POST /api/users/{user}/collection`, `DELETE /api/users/{user}/collection/{media}` | JWT pemilik koleksi |
| `GET/POST /api/creator-studio/media`, `GET/PUT/PATCH/DELETE /api/creator-studio/media/{media}` | JWT creator |
| `POST /api/media`, `PUT/PATCH/DELETE /api/media/{media}` | JWT creator, alamat tulis dari Modul 4 |

Login berhasil mengembalikan field `token`. Klien mengirimkannya melalui header `Authorization: Bearer <token>`. `/api/auth/me` mengembalikan profil pemilik token. `/api/auth/logout` memasukkan token ke blacklist. Cache database menyimpan blacklist agar berlaku pada request berikutnya. Token yang tidak ada, tidak berlaku, atau sudah logout mendapat `401`. Token valid dengan role yang tidak diizinkan mendapat `403`.

Creator Studio adalah kelompok endpoint API. Creator dapat mengelola katalog bersama. Register publik selalu menghasilkan role `user`. Data dari field `role` pada body diabaikan. Endpoint koleksi mempertahankan attach/detach, sekarang dengan pemeriksaan bahwa token milik pengguna pada URL.

## Cover media dan CORS

Kirim `cover` sebagai File melalui `multipart/form-data`. Cover opsional, menerima JPEG, PNG, atau WebP dengan ukuran maksimal **2 MB (2048 KiB)**. Laravel menyimpan berkas di `storage/app/public/covers` dan menyimpan path relatif di `media.cover_path`. Respons menyediakan `cover_path` dan `cover_url` yang dapat diakses tanpa token. Gunakan `genres[0]`, `genres[1]`, dan seterusnya untuk array pada form-data.

Untuk ganti cover dari Postman, kirim `POST` ke URL detail dengan field teks `_method=PATCH`. Gunakan `PATCH` untuk mengubah atribut lewat JSON. Cover lama dibersihkan ketika berhasil diganti atau media dihapus. Pastikan `APP_URL` di `.env` sesuai alamat server agar tautan gambar benar.

Untuk uji **19a**, PHP harus menerima file PNG 2,32 MiB agar Laravel bisa menolaknya dengan batas 2048 KiB. Jalankan `php --ini` untuk menemukan `php.ini` yang aktif. Jika batas PHP masih di bawah ukuran file, atur `upload_max_filesize = 4M` dan `post_max_size = 8M`, lalu mulai ulang `php artisan serve`.

`config/cors.php` mengizinkan origin frontend yang tercantum pada `CORS_ALLOWED_ORIGINS`, dipisahkan koma. Port dan skema termasuk bagian dari origin. Default diatur untuk Vite lokal pada port 5173. Jalankan `php artisan config:clear` setelah mengubahnya.

## Pengujian

Import `postman/FlipPlay_Demo_Modul_5.postman_collection.json` dan ikuti [Panduan Demo](PANDUAN_DEMO.md). Collection revisi memuat 66 request dan 100 pemeriksaan respons. Empat file upload tersedia di `postman/fixtures`. `php artisan test` menjalankan pengujian Laravel pada SQLite in-memory untuk mengisolasi tes dari data MySQL Laragon. Aktifkan `pdo_sqlite` jika menjalankan tes tersebut.
