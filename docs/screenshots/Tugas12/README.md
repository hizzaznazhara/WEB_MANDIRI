# Tugas 12: Testing + Optimisasi Performa

- **Project:** GrowSimulator — Growtopia Practice Hub dan Villain Directory
- **Deskripsi:** Website latihan Growtopia dengan simulator Surgery, panduan Villains, dan direktori karakter berbasis React.

## Kontrak fungsi

| Fungsi | Hasil yang diharapkan | Kondisi tepi |
| --- | --- | --- |
| `filterVillains(villains, query, category)` | Mengembalikan villain yang cocok dengan kata kunci pada nama, kategori, kartu, atau strategi. Pencarian tidak peka kapitalisasi dan urutan data dipertahankan. | Spasi di awal/akhir query diabaikan; kategori `all` tidak membatasi kategori; hasil kosong jika tidak ada yang cocok; data sumber tidak diubah. |
| `summarizeVillains(villains)` | Mengembalikan jumlah total dan jumlah karakter per kategori. | Daftar kosong menghasilkan total `0` dan kategori kosong; daftar sumber tidak diubah. |

Test mengikuti pola Arrange–Act–Assert dan dijalankan dengan `npm test`. **7 test lulus:** 4 untuk filter dan 3 untuk ringkasan. Bukti: [hasil test](test-run.png), [log lengkap](test-output.txt), dan [file test](../../../src/utils/villains.test.js).

## Audit Lighthouse

Audit dilakukan pada halaman beranda production preview (`/`) lewat tab Lighthouse di Chrome DevTools, memakai Chrome for Testing 158 ([build resmi untuk testing](https://developer.chrome.com/docs/automation-and-testing/chrome-for-testing/)), emulasi Moto G Power, dan simulated throttling default.

| Ukuran | Sebelum | Sesudah |
| --- | ---: | ---: |
| Performa | 99/100 | 100/100 |
| First Contentful Paint | 1,5 s | 0,8 s |
| Largest Contentful Paint | 1,7 s | 0,9 s |
| Total Blocking Time | 0 ms | 0 ms |

Rekomendasi teratas sebelum optimisasi adalah mengurangi **21 KiB CSS tak terpakai** dan menangani **render-blocking requests** dengan estimasi penghematan 830 ms. Beranda sekarang tidak mengunduh Bootstrap dari CDN; stylesheet lokal menggantikan aturan Bootstrap yang dipakai halaman tersebut. Audit sesudahnya tidak lagi menandai CSS tak terpakai dan memperkirakan sisa render-blocking sekitar 110 ms. Run ulangan menunjukkan skor dapat berubah ketika Total Blocking Time berubah; FCP dan LCP tetap membaik pada run yang tercatat.

Pada direktori, pencarian menunggu jeda 250 ms setelah pengguna berhenti mengetik. `useMemo` menghitung filter hanya saat data atau filter berubah. Daftar merender enam kartu per batch lewat tombol **Tampilkan karakter lagi**, sehingga direktori panjang tidak memasukkan semua kartu sekaligus ke DOM. `SummaryCard`, `VillainList`, dan `VillainCard` juga memakai memoization untuk menghindari render ulang saat state pencarian berubah.

Bukti audit dari panel Chrome DevTools: [screenshot sebelum](lighthouse-before-devtools.png) dan [screenshot sesudah](lighthouse-after-devtools.png).

## Tampilan responsif

- [Beranda desktop](beranda-desktop.png)
- [Beranda mobile](beranda-mobile.jpg)
