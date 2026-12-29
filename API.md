# API FlipPlay

Base URL lokal: `http://127.0.0.1:8000/api`. Minta JSON dengan header `Accept: application/json`. Untuk endpoint terlindungi, tambahkan `Authorization: Bearer <token>`. ID pada URL merujuk pada ID di database.

| Method | Endpoint (setelah `/api`) | Auth | Role | Deskripsi |
|---|---|---|---|---|
| POST | `/auth/register` | Publik | — | Membuat akun user. Respons 201 memuat `user`. |
| POST | `/auth/login` | Publik | — | Mengembalikan `token`, `expires_in`, dan `user` beserta role. |
| GET | `/auth/me` | Bearer | user, creator | Menampilkan profil akun yang sedang login. |
| POST | `/auth/logout` | Bearer | user, creator | Mengakhiri sesi dengan membatalkan token. |
| GET | `/media` | Publik | — | Daftar media dengan `data` dan informasi halaman di `meta`. Menerima `search`, `type`, `aura`, dan `page`. |
| GET | `/media/{media}` | Publik | — | Detail satu media dalam `data`. |
| GET | `/creator-studio/media` | Bearer | creator | Daftar media untuk Creator Studio. |
| POST | `/creator-studio/media` | Bearer | creator | Menambah media dan cover opsional. Respons 201. |
| GET | `/creator-studio/media/{media}` | Bearer | creator | Melihat detail media. |
| PATCH, PUT | `/creator-studio/media/{media}` | Bearer | creator | Mengubah atribut dan, jika disertakan, cover. Kirim multipart sebagai POST dengan `_method=PATCH`. |
| DELETE | `/creator-studio/media/{media}` | Bearer | creator | Menghapus media. Respons 204. |
| POST | `/media` | Bearer | creator | Jalur penambahan media dari Modul 4. |
| PATCH, PUT, DELETE | `/media/{media}` | Bearer | creator | Jalur perubahan atau penghapusan media dari Modul 4. |
| GET | `/users`, `/users/{user}` | Bearer | user, creator | Menampilkan daftar pengguna atau detail pengguna. |
| GET, POST | `/users/{user}/collection` | Bearer | pemilik koleksi | Membaca koleksi atau menambahkan media dengan `media_id`. |
| DELETE | `/users/{user}/collection/{media}` | Bearer | pemilik koleksi | Melepas media dari koleksi. |

## Body request

- **Register** memakai JSON dengan `name`, `email`, `password`, dan `password_confirmation`. Kata sandi minimal 8 karakter.
- **Login** memakai JSON dengan `email` dan `password`.
- **Simpan media** menerima `title`, `type` (Anime, Manga, atau Drama), `genres` (array), `rating` (0–10), `year` (1800–2100), dan `synopsis`. Untuk form multipart, gunakan `genres[]` atau `genres[0]`, `genres[1]`, dan seterusnya.
- **Cover** dikirim sebagai field file `cover` melalui multipart, dengan format JPEG, PNG, atau WebP hingga 2048 KiB. URL akses publik ada di `data.cover_url`. Saat memakai `FormData`, browser mengatur sendiri header multipart dan boundary-nya.

## Respons yang ditangani frontend

| Status | Arti |
|---|---|
| 401 pada login | Email atau kata sandi salah. Tetap di halaman login. |
| 401 pada request protected | Token hilang, tidak valid, atau sesi berakhir. Hapus sesi lokal dan kembali ke halaman login. |
| 403 | Token valid, tetapi tindakan tersebut tidak diizinkan untuk akun tersebut. |
| 422 | Validasi gagal. Objek `errors` berisi pesan per nama field. |
| 429 | Batas percobaan autentikasi tercapai sementara. |
