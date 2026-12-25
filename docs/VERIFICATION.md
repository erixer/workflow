# Hasil pengujian lokal • 20 Desember 2026

Node 24.24, Next.js 16.5.3, TypeScript strict, Chromium headless dan Linux. Mode demo tanpa kredensial Supabase. Perintah dan batas pengujian dicatat agar dapat diulang.

| Pemeriksaan | Hasil | Bukti dan batas |
|---|---|---|
| npm run typecheck | Lulus | TypeScript pada source dan tes |
| npm run lint | Lulus | ESLint untuk src |
| npm run build | Lulus | Build produksi webpack, halaman utama dan route API |
| npm test | 13/13 lulus | 10 domain, 2 API dan 1 migrasi dengan beberapa assertion |
| npm run e2e | 5/5 lulus | Chromium headless menggunakan build demo. Screenshot [desktop](images/board.png) dan [mobile](images/mobile.png) |

## Perilaku yang diperiksa

- Domain memeriksa mutasi atomik, versi basi, anchor salah kolom, izin nonanggota, batas proyek privat, akses guest, undangan, konversi pesan, validasi judul, tanggal Jakarta serta manager terakhir.
- API memeriksa penolakan tanpa sesi, proyeksi respons dan konflik compare-and-swap dengan fetch Auth dan Data API tiruan.
- PGlite menjalankan SQL migrasi, validasi update versi, trigger, pembatasan SELECT dan visibilitas sinyal. Schema auth, storage dan publication disiapkan khusus sebagai fixture.
- E2E memeriksa siklus tugas sampai hapus, checklist dan komentar, reload, drag lintas kolom dengan dua tab, chat menjadi tugas, daftar, kalender, dashboard, mobile 390 px, tema, filter, pembuatan proyek, kontrol kolom, lampiran demo dan inbox.

## Belum diverifikasi

Supabase hosted, Auth email, RLS di akun nyata, PostgREST nyata, Storage, Realtime lintas perangkat, kuota, latensi p95, kinerja banyak pengguna, Safari, gesture sentuh fisik, deployment, GitHub Actions dan pemuatan aturan pada instalasi Antigravity pengguna. Gunakan [skenario staging](SUPABASE.md) dan [audit](SECURITY_AUDIT.md). Tes demo memakai dua tab browser dengan akun sama, bukan dua akun cloud.

## Tambahan paket database

Sesudah penambahan seed, npm test lulus 16 dari 16. Tambahan tiga tes mencakup data fixture dan akses per role, migrasi di PGlite dengan seed SQL berulang, serta script provisioning dengan Auth, Storage dan PostgREST tiruan. Typecheck dan lint lulus. Bukti build dan Playwright di atas berasal dari aplikasi MVP sebelumnya. Tidak ada perubahan pada source UI atau API pada paket database ini.
