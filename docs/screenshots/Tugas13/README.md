# Bukti Tugas 13 — Integrasi AI

Tangkapan layar dan draf laporan tugas ada di folder ini. Jangan masukkan API key ke dalam screenshot, laporan, atau repository.

## Checklist bukti

- [x] Diagram arsitektur dan trust boundary: [`arsitektur-ai.md`](../../Tugas13/arsitektur-ai.md).
- [x] [Draf AI sebelum simpan](01-ai-draft-preview.png) dan [hasil setelah simpan](02-villain-saved.png).
- [x] [Error API key dummy](03-ai-invalid-key-error.png).
- [x] [Uji prompt injection](04-prompt-injection-normalized.png).
- [x] Draf laporan: [`laporan.md`](laporan.md).
- [x] Laporan PDF siap dikumpulkan: [`laporan-tugas13.pdf`](laporan-tugas13.pdf).
- [x] Repository: https://github.com/hizzaznazhara/WEB_MANDIRI.

## Konfigurasi lokal

Atur `GEMINI_API_KEY` di `backend/.env`, kemudian jalankan backend dan frontend sesuai petunjuk di README utama. Endpoint AI hanya dapat dipanggil dengan Bearer token hasil login admin.
