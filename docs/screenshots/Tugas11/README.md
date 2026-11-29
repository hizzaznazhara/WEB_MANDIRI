# Tugas 11 — JWT Auth + Keamanan Dasar

## Bukti screenshot yang dikumpulkan

1. `01-login-access-token.png` — response `POST /api/v1/auth/login` di REST Client yang menampilkan `accessToken`.
2. `02-authorized-request.png` — DevTools Network saat menambah Villain dari web setelah login. Pilih request `POST /api/v1/villains`, tampilkan Request Headers `Authorization: Bearer ...` dan response sukses.
3. `03-unauthorized-401.png` — request POST yang sama tanpa header Authorization. Gunakan request tanpa token di `backend/auth.http`; response harus `401 Unauthorized`.
4. `04-hashed-password.png` — tabel `users` di pgAdmin. Tampilkan email dan `passwordHash`; pastikan password aslinya tidak ditampilkan di screenshot.
5. `05-security-headers.png` — DevTools Network pada response API, tab Headers. Tampilkan header seperti `content-security-policy`, `x-content-type-options`, atau `x-frame-options` dari Helmet.

Simpan gambar bukti di folder ini, lalu gabungkan dengan link repository dan penjelasan berikut dalam PDF/Word untuk pengumpulan.

## Penjelasan singkat (siap ditempel ke dokumen)

Fitur registrasi dan login berada di `backend/src/auth`. Password pengguna tidak disimpan sebagai teks biasa, tetapi di-hash menggunakan bcryptjs sebelum dimasukkan ke tabel `users`. Saat login berhasil, server menerbitkan JWT yang berlaku satu jam. `JwtAuthGuard` memeriksa token Bearer pada request `POST`, `PATCH`, dan `DELETE` Villain; request tanpa token atau token yang salah mendapat status 401. Form login di halaman Villain mengirim token tersebut pada aksi admin.

Keamanan tambahan dipasang dengan Helmet melalui `backend/src/main.ts`, yang menambahkan security header pada response. Endpoint login juga dibatasi lima request per menit. Untuk mengurangi risiko SQL Injection, query database dibuat melalui Prisma ORM dengan parameter terpisah, bukan dengan menyusun SQL dari input pengguna. DTO NestJS memvalidasi bentuk dan panjang input sebelum diproses.

## Request cepat untuk bukti

Pakai `backend/auth.http`: registrasikan akun, login, tempel token ke `@accessToken`, lalu jalankan dua request private. Untuk screenshot header browser, buka `villains.html`, login, lalu tambah data percobaan dan pilih request POST di tab Network.
