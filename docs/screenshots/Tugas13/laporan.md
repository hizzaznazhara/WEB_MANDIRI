# Laporan Tugas 13 — Integrasi Layanan AI

## Fitur yang dibuat

GrowSimulator menyediakan pembuatan draf data Villain dari deskripsi bebas. Gemini menghasilkan `name`, `category`, `hp`, `cards`, dan `strategy`. Draf masuk ke form untuk ditinjau dan diedit admin; endpoint AI tidak menyimpan data.

## Arsitektur dan trust boundary

Diagram lengkap ada di [`../../Tugas13/arsitektur-ai.md`](../../Tugas13/arsitektur-ai.md). Browser mengirim deskripsi dan Bearer token ke endpoint NestJS. Backend memvalidasi input, memanggil Gemini dengan key dari `backend/.env`, lalu menormalisasi respons sebelum mengirim JSON draf ke browser. Setelah admin mengonfirmasi, frontend mengirim form melalui endpoint Villain yang sudah dilindungi JWT.

## Risiko LLM dan mitigasi

Penilaian memakai daftar OWASP LLM Top 10 2026 yang terbaru saat laporan disusun.

| Risiko OWASP | Relevansi dan mitigasi |
| --- | --- |
| LLM01:2026 Prompt Injection | Pengguna dapat memasukkan instruksi override. Prompt menyuruh model memperlakukan deskripsi sebagai data; backend memvalidasi struktur dan memakai fallback bila field memuat penanda serangan yang diuji; admin meninjau draf. Penanda ini mitigasi terbatas, bukan deteksi semua serangan. |
| LLM02:2026 Sensitive Information Disclosure | API key hanya berada di backend `.env`, tidak di browser. Input fitur ini ditujukan untuk deskripsi karakter fiktif; jangan kirim rahasia atau data pribadi. Gemini free tier dapat memakai konten untuk peningkatan produk, sehingga gunakan data non-sensitif. |
| LLM03:2026 Excessive Agency | Model tidak memiliki alat atau akses database. Endpoint AI hanya mengembalikan draf. Penulisan database dilakukan lewat CRUD terproteksi setelah admin menekan Simpan. Endpoint AI memerlukan JWT. |
| LLM06:2026 Unbounded Consumption | Deskripsi dibatasi 600 karakter, output 500 token, request provider 25 detik, dan endpoint dibatasi 5 request per menit. |
| LLM10:2026 Improper Output Handling | JSON model diparse lalu dinormalisasi dengan allowlist field, kategori enum, HP integer 1–999, batas panjang, sanitasi kontrol, dan fallback. Endpoint simpan melakukan validasi DTO lagi sebelum database. |

Referensi daftar OWASP: [Top 10 for LLM Applications 2026](https://genai.owasp.org/top-10-for-llm-applications-2026/).

## Human-in-the-loop

AI dapat membuat detail yang salah atau tidak cocok dengan maksud admin. Karena itu hasil AI hanya draf. Admin memeriksa dan dapat mengubah semua field; penyimpanan terjadi hanya sesudah tombol konfirmasi ditekan. Pola ini mencegah keluaran model langsung mengubah data permanen tanpa keputusan pengguna.

## Keputusan desain

Integrasi memakai satu endpoint backend khusus, bukan memanggil provider dari browser. Ini menjaga key di server dan memberi satu tempat untuk validasi, timeout, pembatasan request, penanganan error, dan normalisasi. Model diminta mengembalikan JSON terstruktur, tetapi respons tetap dinormalisasi karena format terstruktur tidak menggantikan validasi aplikasi.

## Bukti yang harus dilampirkan

- [x] [Draf AI sebelum disimpan](01-ai-draft-preview.png).
- [x] [Data setelah konfirmasi simpan](02-villain-saved.png).
- [x] [Pesan UI saat API key dummy tidak valid](03-ai-invalid-key-error.png).
- [x] [Uji prompt injection dan draf ternormalisasi](04-prompt-injection-normalized.png).
- [x] Repository: [hizzaznazhara/WEB_MANDIRI](https://github.com/hizzaznazhara/WEB_MANDIRI).

## Hasil pemeriksaan

- Build frontend berhasil.
- Build backend NestJS berhasil; mode watch juga melaporkan 0 error kompilasi.
- Unit test yang sudah ada: 7 lulus.
- Uji API: tanpa token mendapat 401; DTO tidak valid mendapat 400; provider mengembalikan draf terstruktur; prompt injection menghasilkan field valid tanpa meneruskan `HACKED`; key dummy menghasilkan 503 dengan pesan konfigurasi yang jelas.
- Akun dan Villain uji sementara dihapus setelah pengambilan bukti.

## Referensi provider

Gemini Developer API menyebut free tier untuk model yang tersedia dan mendokumentasikan output JSON terstruktur. Kuota, model yang tersedia, dan kelayakan free tier dapat berubah atau berbeda menurut akun ([pricing](https://ai.google.dev/gemini-api/docs/pricing), [structured output](https://ai.google.dev/gemini-api/docs/structured-output)).
