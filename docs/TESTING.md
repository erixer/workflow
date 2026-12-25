# Strategi pengujian

## Tes project

Jalankan npm test dengan Node.js 24. Test runner bawaan Node dan tsx mengimpor logika produksi. Migrasi berjalan di PGlite dengan tiruan objek Supabase. Untuk E2E jalankan npm run build tanpa environment Supabase, npx playwright install chromium dan npm run e2e. Lihat [hasil dan batas verifikasi](VERIFICATION.md). Matriks di bawah juga memuat target yang belum diuji. Workflow GitHub Actions terdapat di .github/workflows/ci.yml.

## Contoh mandiri lama

Dari root paket dengan Node.js 22 atau lebih baru, jalankan `node --test examples/unit/domain.test.mjs`. Contoh ini tidak perlu instalasi dependency, jaringan atau kredensial. Modul contoh menerima ID kartu unik dan tanggal ISO lokal yang sudah divalidasi. Fungsi izin hanya memodelkan kebijakan UI.

Untuk aplikasi Next.js gunakan Vitest dan Testing Library jika sesuai manifest. Pindahkan skenario ke tes yang mengimpor fungsi produksi sesungguhnya. Jangan mempertahankan salinan algoritme contoh sebagai satu-satunya tes aplikasi. Pakai Playwright untuk alur browser dan Supabase lokal untuk pengujian kebijakan.

## Matriks pengujian minimum

| ID | Unit atau komponen | Integrasi atau end-to-end |
|---|---|---|
| FS-01–02 | Parsing input, undangan kedaluwarsa, role kosong | Login, logout, invite dua kali, owner terakhir dan larangan lintas workspace |
| FS-03–04 | Judul spasi, checklist kosong, PIC ganda | Proyek privat, PIC bukan anggota, lampiran ditolak dan akses drawer |
| FS-05 | Urutan awal/tengah/akhir, no-op, anchor hilang, snapshot asli utuh | Dua sesi, server menolak, kartu ke kolom kosong, konflik versi, retry requestId sama dan keyboard |
| FS-06–07 | Deduplikasi pesan dan pembatalan form | Reconnect, channel privat, dua klik konfirmasi, sumber tidak dapat diakses |
| FS-08 | Status baca idempoten | Penerima lain tidak dapat menandai dibaca |
| FS-09–10 | Tengah malam lokal, tanggal kosong, selesai, penyebut nol | Pindah tanggal, filter PIC, count konsisten dan layout per akun |

## Contoh skenario konkurensi FS-05

Dua sesi membaca versi 7. A dan B mengirim mutasi berbeda dengan expectedBoardVersion 7. Harapkan satu commit versi 8 dan satu konflik. Keduanya memuat ulang versi 8 dengan setiap kartu muncul tepat sekali. Kirim ulang permintaan pemenang dengan ID dan payload sama. Versi tetap 8 dan activity tetap satu. Uji juga timeout sesudah commit.

## Aturan eksekusi

- Gunakan Arrange, Act, Assert. Satu perilaku per tes, nama menggambarkan hasil. Bekukan waktu dan zona. Mock batas I/O untuk unit saja. Bersihkan fixture milik tes setelah selesai.
- Jangan mock hasil RLS saat mengklaim isolasi. Gunakan sesi A–E dari [audit](SECURITY_AUDIT.md), periksa data sebelum dan sesudah. Uji kasus diizinkan dan ditolak.
- Di browser gunakan locator berbasis role, tunggu kondisi UI dan hindari sleep tetap. Simpan trace tersanitasi bila gagal.
- Di CI gunakan package manager sesuai lockfile dan skrip nyata. Urutan usulan adalah lint, typecheck, unit, integrasi lokal, build dan E2E. Wajibkan pemeriksaan yang relevan lewat pengaturan merge setelah CI tersedia.
- Catat commit, versi runtime, perintah, jumlah lulus/gagal/skip, bukti dan batas cakupan. Setiap perubahan aturan bisnis harus punya kasus sukses dan gagal. Coverage baris saja tidak membuktikan kontrol akses.
