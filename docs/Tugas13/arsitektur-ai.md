# Rancangan Arsitektur AI — Tugas 13

## Fitur

Admin menulis deskripsi bebas tentang villain. AI mengubah deskripsi itu menjadi draf terstruktur berisi `name`, `category`, `hp`, `cards`, dan `strategy`. Draf hanya mengisi form di frontend; AI tidak menyimpan data ke database.

## Diagram alur dan trust boundary

```mermaid
flowchart LR
  subgraph TB1["Trust boundary 1 — Browser pengguna, tidak tepercaya"]
    U["Admin menulis deskripsi villain"]
    F["Frontend React: tampilkan draf untuk ditinjau dan diedit"]
    C["Admin menekan Simpan"]
  end

  subgraph TB2["Trust boundary 2 — Backend aplikasi, layanan tepercaya"]
    A["POST /api/v1/ai/villain-draft<br/>JWT guard + DTO validation"]
    P["Susun prompt dan panggil provider<br/>API key dibaca dari backend .env"]
    N["Normalisasi respons AI<br/>validasi field + nilai fallback"]
    S["POST /api/v1/villains<br/>JWT guard + DTO validation"]
    DB[("PostgreSQL")]
  end

  subgraph TB3["Trust boundary 3 — Provider AI pihak ketiga"]
    AI["Gemini Developer API"]
  end

  U -->|"deskripsi + Bearer token"| A
  A --> P
  P -->|"teks deskripsi"| AI
  AI -->|"respons model, dianggap tidak tepercaya"| N
  N -->|"JSON draf terstruktur"| F
  F -->|"setelah pengguna meninjau / mengedit"| C
  C -->|"data yang dikonfirmasi + Bearer token"| S
  S -->|"hanya setelah konfirmasi"| DB

  A -.->|"error provider ditangani sebagai respons API yang jelas"| F
```

## Batas keamanan dan keputusan alur

- Input deskripsi berasal dari pengguna dan diperlakukan sebagai data tidak tepercaya. DTO membatasi format dan panjangnya sebelum dikirim ke model.
- Endpoint AI dilindungi `JwtAuthGuard`, mengikuti pola endpoint pengelolaan Villain yang sudah ada.
- API key disimpan di `backend/.env` dan hanya dibaca backend. Kunci tidak dikirim ke browser atau ditulis di frontend.
- Respons model juga dianggap tidak tepercaya. Fungsi normalisasi hanya menerima field dan nilai yang sesuai skema; nilai yang tidak valid diganti dengan fallback yang aman.
- Endpoint AI hanya mengembalikan draf dan tidak menulis ke database. Pengguna harus meninjau, mengedit bila perlu, lalu menekan tombol Simpan yang menggunakan endpoint Villain terproteksi.
- Jika provider gagal, backend mengembalikan pesan error yang jelas agar frontend tetap dapat menampilkan kondisi gagal tanpa crash.

## Format keluaran draf

```json
{
  "name": "Nama villain",
  "category": "Villain",
  "hp": 8,
  "cards": "Nama kartu",
  "strategy": "Strategi singkat"
}
```

Nilai `category` harus salah satu dari `Villain`, `Mastermind`, atau `Supervillain`; `hp` harus bilangan bulat dalam rentang yang diterima form. Field teks dibatasi mengikuti DTO Villain yang sudah ada.

Implementasi provider menggunakan Gemini `generateContent` dengan `responseJsonSchema`; backend tetap menormalisasi respons model untuk menerapkan batas field, enum, rentang angka, dan fallback.
