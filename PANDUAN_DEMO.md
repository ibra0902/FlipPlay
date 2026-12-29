# Panduan Demo FlipPlay Modul 5 Revisi

1. Nyalakan MySQL Laragon dan jalankan Laravel sesuai README. Import `postman/FlipPlay_Demo_Modul_5.postman_collection.json` ke Postman Desktop. Pilih collection **FlipPlay - Demo Modul 5 Revisi (JWT dan Creator Studio)**.
2. Pastikan variabel collection `base_url` sesuai alamat server. Jalankan request dari atas ke bawah, termasuk nomor dengan huruf seperti 02a. Nomor 03 membuat akun demo baru. Nomor 07 dan 15 menyimpan Bearer Token user dan creator secara otomatis.
3. Siapkan empat berkas upload pada tabel di bawah. Di tiap request, buka **Body → form-data**, pilih file lokal pada baris `cover`, lalu kirim. Jika memakai Collection Runner dengan path bawaan `fixtures/...`, gunakan folder `postman` sebagai working directory, atau pindahkan folder `fixtures` ke working directory Postman. Simpan pilihan file sebelum menjalankan Runner.
4. Lihat **Test Results** setelah menekan **Send**, atau ringkasan setelah **Run**. Status seperti 401, 403, 404, 409, dan 422 memang diharapkan pada skenario penolakan. Jika login atau register mendapat 429 setelah mengulang request, tunggu sesuai header `Retry-After`.

| Request | Berkas dari `postman/fixtures` | Hasil |
|---|---|---|
| 19 | `invalid.txt` | 422, format cover ditolak |
| 19a | `cover-terlalu-besar.png` | 422, batas 2048 KiB. Periksa setelan PHP di README sebelum uji ini. |
| 20 | `cover.png` | 201, media dibuat dan respons memuat URL cover |
| 24 | `cover-baru.png` | 200, URL cover berubah |

## Cakupan endpoint

| Method dan route | Request berhasil | Request gagal |
|---|---|---|
| `GET /api/media` | 01–02 | 02a, filter salah |
| `GET /api/media/{media}` | 02b, 27 | 29, 30h |
| `POST /api/auth/register` | 03 | 03a, email sudah terdaftar |
| `POST /api/auth/login` | 07, 15 | 06, password salah |
| `GET /api/auth/me` | 08, 16 | 04, 32 |
| `POST /api/auth/logout` | 31, 33 | 31a, 31b |
| `GET /api/users` | 08b | 08a |
| `GET /api/users/{user}` | 08d | 08c |
| `GET /api/users/{user}/collection` | 13, 14b | 13a, 17 |
| `POST /api/users/{user}/collection` | 12 | 12a, 12b |
| `DELETE /api/users/{user}/collection/{media}` | 14 | 14a |
| `GET /api/creator-studio/media` | 18 | 05, 09, 34 |
| `POST /api/creator-studio/media` | 20 | 10, 19, 19a |
| `GET /api/creator-studio/media/{media}` | 22 | 22a, 28a |
| `PUT /api/creator-studio/media/{media}` | 22e | 22b |
| `PATCH /api/creator-studio/media/{media}` | 23, 24 memakai `_method=PATCH` | 22c, 23a |
| `DELETE /api/creator-studio/media/{media}` | 28 | 22d, 28b |
| `POST /api/media` | 30a | 11 |
| `PUT /api/media/{media}` | 30c | 30b |
| `PATCH /api/media/{media}` | 30e | 30d |
| `DELETE /api/media/{media}` | 30g | 30f |

Request 21 dan 25 membuka cover tanpa token. Request 26 dan 30 memeriksa bahwa URL cover lama berhenti berfungsi setelah cover diganti atau medianya dihapus. Request 35 menguji CORS untuk frontend lokal. Untuk menunjukkan file di HeidiSQL atau di folder `storage/app/public/covers`, lakukan setelah 20 atau 24 dan sebelum 28.

## Peta rubrik halaman 45

| Aspek | Bobot | Lokasi implementasi |
|---|---:|---|
| Autentikasi JWT | 10% | `routes/api.php`, `AuthController.php`, `config/auth.php`, dan `config/jwt.php` |
| Middleware dan proteksi route | 10% | `routes/api.php`, `bootstrap/app.php`, `auth:api`, dan `OwnCollection.php` |
| Otorisasi berbasis role | 10% | Migration `users.role`, `RegisterRequest.php`, `CreatorSeeder.php`, dan `RequireRole.php` |
| Creator Studio | 10% | Grup `creator-studio` di `routes/api.php` dan `MediaController.php` |
| File upload | 5% | `StoreMediaRequest.php`, `UpdateMediaRequest.php`, `MediaController.php`, dan `MediaResource.php` |
| Pengujian Postman | 5% | Collection berisi 66 request dan 100 pemeriksaan respons |
