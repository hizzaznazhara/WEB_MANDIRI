# GrowSimulator — Direktori Villain

Aplikasi latihan Growtopia dengan frontend React dan backend NestJS. Pengguna dapat melihat, menambah, mengubah, dan menghapus catatan karakter Villain. REST API menggunakan Prisma ORM dan PostgreSQL lokal agar perubahan data tetap tersimpan setelah server dimulai ulang.

## Menyiapkan PostgreSQL dan backend

Pastikan PostgreSQL berjalan, lalu buat database `growsimulator` (misalnya lewat pgAdmin atau `psql`). Contoh perintah:

```bash
createdb -h localhost -p 5432 -U postgres growsimulator
```

Di terminal backend, buat file `.env` dari contoh dan isi password PostgreSQL lokal:

```powershell
cd backend
Copy-Item .env.example .env
```

Kemudian jalankan migrasi, isi data karakter awal, dan mulai API:

```bash
npm install
npx prisma migrate dev --name init
npx prisma generate
npm run db:seed
npm run start:dev
```

Variabel koneksi berada di `backend/.env` dengan format `postgresql://USER:PASSWORD@localhost:5432/growsimulator?schema=public`. Jangan commit file `.env`. Prisma 7 memerlukan perintah `generate` secara terpisah setelah migrasi. Untuk migrasi berikutnya gunakan nama perubahan yang sesuai, misalnya `npx prisma migrate dev --name add_field`, lalu `npx prisma generate`.

## Menjalankan frontend

Di terminal terpisah, masuk ke folder frontend:

```bash
npm install
npm run dev
```

Buka alamat Vite yang ditampilkan, biasanya `http://localhost:5173`. Proxy Vite meneruskan `/api` ke NestJS di `http://localhost:3000`.

## Persiapan deployment production

Aplikasi terdiri dari frontend statis Vite, API NestJS, dan PostgreSQL terkelola. Deploy frontend dan backend ke layanan yang mendukung static hosting dan Node.js, lalu siapkan PostgreSQL terkelola. URL publik dan kredensial layanan harus dibuat di dashboard hosting; jangan commit nilai rahasia.

### Environment variable

Backend membutuhkan:

| Variable | Nilai |
| --- | --- |
| `DATABASE_URL` | URL koneksi PostgreSQL production dari provider database |
| `DIRECT_URL` atau `DATABASE_URL_UNPOOLED` | Koneksi PostgreSQL langsung untuk Prisma CLI/migrasi; Neon Vercel menyediakan `DATABASE_URL_UNPOOLED` otomatis |
| `JWT_SECRET` | Secret acak minimal 32 karakter |
| `GEMINI_API_KEY` | API key Gemini, hanya di environment backend |
| `GEMINI_MODEL` | Opsional; default `gemini-3.5-flash-lite` |
| `FRONTEND_URL` | Origin frontend publik, tanpa path; beberapa origin dipisahkan koma |
| `PORT` | Port yang diberikan platform hosting |
| `NODE_ENV` | Atur ke `production` |

Frontend membutuhkan `VITE_API_BASE_URL` saat build, diisi origin backend publik tanpa trailing slash atau `/api/v1`, misalnya `https://api.example.com`. Nilai berawalan `VITE_` masuk ke bundle publik, jadi jangan pernah taruh secret di sana.

### Perintah build dan migrasi

Atur root direktori build frontend ke `frontend`, gunakan `npm ci` dan `npm run build`, lalu publikasikan folder `dist`. Atur root backend ke `backend`, gunakan `npm ci`, `npm run build`, dan jalankan `npm run start:prod`.

Jalankan `npm run db:migrate:deploy` sebagai langkah release backend sebelum aplikasi menerima traffic. Perintah ini menerapkan migration yang sudah tercatat di `backend/prisma/migrations` ke database production melalui `DIRECT_URL` atau `DATABASE_URL_UNPOOLED` jika tersedia, sementara API memakai `DATABASE_URL`. Ini mendukung provider serverless yang memberi URL pooled dan direct secara terpisah. `prisma migrate dev` hanya untuk pengembangan lokal karena dapat membuat migration baru dan meminta reset database; jangan gunakan untuk deployment production. Seed data bersifat opsional dan dijalankan terpisah dengan `npm run db:seed` bila memang dibutuhkan.

Backend hanya mengizinkan origin dalam `FRONTEND_URL` saat production. Untuk lokal, CORS mengizinkan `http://localhost:5173` dan proxy Vite tetap mengarahkan `/api` ke `http://localhost:3000`. Gunakan HTTPS untuk kedua layanan publik dan verifikasi request login, daftar villain, operasi admin, serta draf AI di tab Network setelah konfigurasi provider tersedia.

Deploy ke layanan publik belum dilakukan dari workspace ini; langkah tersebut membutuhkan URL frontend/backend, database terkelola, dan secret dari akun hosting.

## API Villains

Base URL lokal: `http://localhost:3000/api/v1/villains`

| Method | Endpoint | Aksi |
| --- | --- | --- |
| GET | `/api/v1/villains` | Daftar semua villain |
| GET | `/api/v1/villains/:id` | Detail satu villain |
| POST | `/api/v1/villains` | Tambah villain |
| PATCH | `/api/v1/villains/:id` | Ubah villain |
| DELETE | `/api/v1/villains/:id` | Hapus villain |

Request REST Client tersedia di [`backend/villains.http`](backend/villains.http). Validasi request tetap dilakukan oleh DTO. Nama duplikat (termasuk beda kapitalisasi) menghasilkan `409 Conflict`, sedangkan ID yang tidak ditemukan menghasilkan `404 Not Found`.

## JWT Auth (Tugas 11)

- Daftar akun: `POST /api/v1/auth/register` dengan `{ "email": "admin@example.com", "password": "minimal8" }`.
- Login: `POST /api/v1/auth/login` dengan email dan password; response berisi `accessToken` berlaku 1 jam.
- `POST`, `PATCH`, dan `DELETE /api/v1/villains` perlu header `Authorization: Bearer <accessToken>`. GET daftar/detail tetap publik.
- Password akun di-hash dengan bcryptjs (cost 12) dan disimpan pada kolom `passwordHash` tabel `users`.
- Helmet memasang security header; rate limit login adalah 5 request per menit per alamat IP. API lain dibatasi 100 request per menit.
- Prisma memakai query terparameterisasi untuk operasi database, sehingga input tidak digabungkan sebagai SQL mentah.

Isi `JWT_SECRET` di `backend/.env` dengan secret acak yang panjang. Untuk menerapkan tabel users pada database lokal, jalankan `npx prisma migrate dev` dari folder `backend`, lalu mulai API dan frontend seperti langkah di atas. Panduan screenshot dan naskah penjelasan singkat ada di [`docs/screenshots/Tugas11/README.md`](docs/screenshots/Tugas11/README.md). Contoh request tersedia di [`backend/auth.http`](backend/auth.http) dan [`backend/villains.http`](backend/villains.http).

## Task Planner (Modul 15)

- `GET /api/v1/tasks`, `POST /api/v1/tasks`, `PATCH /api/v1/tasks/:id`, dan `DELETE /api/v1/tasks/:id` memerlukan JWT Bearer. Data task dibatasi ke pemilik akun.
- `POST /api/v1/ai/task-draft` menerima `{ "description": "..." }` dan mengembalikan draf `{ "title": "...", "description": "..." }` melalui Groq. Isi `GROQ_API_KEY` dan opsional `GROQ_MODEL` di backend.
- Frontend task planner tersedia pada `/tasks`; `/login` dan `/register` juga diarahkan ke halaman task planner oleh `frontend/vercel.json`.
- Model `Task` dan migrasi additive ada di `backend/prisma/schema.prisma` serta `backend/prisma/migrations/20261223000000_add_tasks/`. Project memakai Prisma 7: `prisma.config.ts` memilih `DIRECT_URL`, lalu fallback `DATABASE_URL_UNPOOLED` dan `DATABASE_URL` untuk CLI migrasi. API tetap memakai `DATABASE_URL`.
- Untuk Render, pilih Root Directory `backend`, Build Command `npm install && npm run build && npm run db:migrate:deploy`, dan Start Command `npm run start:prod`. Isi `DATABASE_URL` dengan URL pooled, `DIRECT_URL` dengan URL Neon direct, `JWT_SECRET`, `CORS_ORIGIN`, `GROQ_API_KEY`, serta `GEMINI_API_KEY` untuk fitur Villain yang sudah ada. Jangan set `PORT` manual.
- Untuk Vercel, pilih Root Directory `frontend`, Output Directory `dist`, dan set `VITE_API_URL` ke origin backend HTTPS tanpa slash akhir. Perubahan env Vite memerlukan redeploy.

## Struktur backend

| Path | Peran |
| --- | --- |
| `backend/prisma/schema.prisma` | Model `Villain` dan enum kategori |
| `backend/prisma/migrations/` | Riwayat perubahan struktur PostgreSQL |
| `backend/src/prisma/prisma.service.ts` | Prisma Client sebagai provider NestJS |
| `backend/src/villains/dto/` | Validasi payload create dan update |
| `backend/src/villains/villains.service.ts` | CRUD database melalui Prisma |
| `backend/src/villains/villains.controller.ts` | Endpoint HTTP (tetap memakai service lewat dependency injection) |
| `frontend/src/App.jsx` | Memuat dan mengubah data lewat API |
| `frontend/src/components/VillainForm.jsx` | Form untuk tambah dan edit |
| `frontend/src/components/VillainCard.jsx` | Kartu data dengan aksi edit dan hapus |

`npm run db:seed` menambahkan delapan karakter awal satu kali; seed aman dijalankan ulang dan tidak menimpa data yang sudah ada. Data baru yang dibuat lewat API tersimpan permanen di PostgreSQL.

## Screenshot

Bukti request REST Client untuk tugas sebelumnya tersimpan di `docs/screenshots/Tugas09/`:

- [GET daftar Villain](docs/screenshots/Tugas09/GET_daftar_villain.png)
- [POST Villain](docs/screenshots/Tugas09/POST_daftar_villain.png)
- [GET satu Villain](docs/screenshots/Tugas09/GET_satu_villain.png)
- [PATCH Villain](docs/screenshots/Tugas09/PATCH_villain.png)
- [DELETE Villain](docs/screenshots/Tugas09/DELETE_villain.png)
- [Error 404](docs/screenshots/Tugas09/Error_404.png)
- [Error nama duplikat 409](docs/screenshots/Tugas09/Error_data_sama.png)

Checklist tangkapan layar yang diminta untuk Tugas 10 ada di [`docs/screenshots/Tugas10/README.md`](docs/screenshots/Tugas10/README.md).

## Tugas 12: Testing + Optimisasi Performa

Kontrak fungsi, hasil 7 unit test, audit Lighthouse sebelum/sesudah, dan screenshot desktop/mobile tersedia di [`docs/screenshots/Tugas12/README.md`](docs/screenshots/Tugas12/README.md).

## Halaman web

- `index.html` adalah beranda GrowSimulator dengan navigasi ke Surgery, Villains Guide, direktori, dan formulir saran.
- `villains.html` membuka direktori React yang terhubung ke backend NestJS.
- `surgery.html`, `crime.html`, dan `form.html` adalah halaman Surgery, panduan Villains, dan saran yang sudah menjadi bagian dari web ini.

## Tugas 13: Integrasi AI

Rancangan arsitektur dan batas kepercayaan ada di [`docs/Tugas13/arsitektur-ai.md`](docs/Tugas13/arsitektur-ai.md). Fitur AI membuat draf data Villain dari deskripsi bebas. Endpoint `POST /api/v1/ai/villain-draft` memerlukan JWT dan hanya mengembalikan draf; data baru masuk database setelah admin meninjau form dan menekan tombol simpan.

Provider yang dipakai adalah Gemini Developer API. Isi `GEMINI_API_KEY` di `backend/.env` dan, bila perlu, atur `GEMINI_MODEL` (default `gemini-3.5-flash-lite`). Model ini tercantum pada free tier resmi saat rancangan dibuat; ketersediaan kuota dapat bergantung pada akun dan berubah sewaktu-waktu. Jangan menaruh API key pada frontend. Endpoint membatasi input dengan DTO, menerapkan rate limit, meminta JSON terstruktur, dan tetap menormalisasi respons model ke field Villain yang diizinkan.

Laporan PDF siap dikumpulkan di [`docs/screenshots/Tugas13/laporan-tugas13.pdf`](docs/screenshots/Tugas13/laporan-tugas13.pdf); sumber Markdown, HTML, dan seluruh tangkapan layar juga ada di folder tersebut.
