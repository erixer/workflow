# FlowSpace • project kolaborasi tim

Next.js App Router, TypeScript strict, Tailwind CSS, dnd-kit, Motion, Zustand, TanStack Query, Zod dan Supabase. Tampilan menggunakan komponen React lokal dan ikon Lucide. Bahasa antarmuka Indonesia.

## Database dan seed

- [Struktur tabel, ERD dan kamus JSONB](docs/DATABASE.md)
- [Panduan 8 akun uji dan 60 kartu](docs/SEED.md)
- [Migrasi awal](supabase/migrations/202612200001_flowspace.sql), [seed SQL alternatif](supabase/seed.sql) dan [verifikasi](supabase/verify.sql)

Gunakan npm run db:seed untuk jalur lengkap setelah mengatur .env.local di Supabase pengembangan. Password dibuat acak saat dijalankan. Jangan gunakan akun produksi.

## Coba dalam mode demo

Gunakan Node.js 24 dan npm. Dari folder yang berisi package.json jalankan:

```sh
npm ci
npm run dev
```

Buka http://localhost:3000. Tanpa variabel Supabase, demo otomatis menyiapkan workspace Studio Ruang berisi tiga proyek dan sebelas kartu contoh. Data demo hanya disimpan di localStorage browser. Jangan masukkan data sensitif. Gunakan localhost atau HTTPS agar crypto.randomUUID tersedia. Untuk mengulang demo, hapus kunci flowspace-v1 dari penyimpanan origin ini setelah menyimpan data yang masih dibutuhkan.

![Board demo](docs/images/board.png)

1. Seret kartu ke kartu lain untuk menyisipkannya di depan kartu tujuan. Jatuhkan di ruang kosong kolom untuk menaruhnya di akhir. Di layar sentuh, tahan sebentar sebelum menyeret.
2. Klik kartu atau tekan Enter. Edit PIC, deadline, label dan checklist lalu pilih Simpan tugas. Tombol Naik dan Turun langsung mengubah urutan. Simpan edit lain dahulu. Komentar dan unggahan tersimpan langsung.
3. Buka Chat, pilih Buat tugas pada pesan dan periksa judul serta PIC. Setelah disimpan, tombol berubah menjadi Buka tugas.
4. Gunakan filter untuk memeriksa beban per PIC, seret widget dashboard atau gunakan panah. Tugas saya, kalender dan dashboard mengikuti proyek aktif. Inbox menyatukan penugasan di workspace.
5. Klik nama workspace untuk berpindah, membuat workspace baru atau keluar dari akun cloud. Pada layar kecil, buka navigasi melalui tombol kiri atas.

## Kolaborasi akun nyata

Ikuti [setup Supabase](docs/SUPABASE.md). Setelah konfigurasi, hentikan dev server dan jalankan ulang. Akun cloud tidak mengimpor data demo. Kode undangan dibagikan manual. Akun yang baru bergabung belum mendapat akses ke proyek privat.

## Verifikasi

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run e2e
```

E2E memakai build demo dengan variabel Supabase kosong. Playwright menjalankan server lokal di port 3219. Gunakan npm start sesudah build untuk menjalankan produksi. Untuk menjalankan di hosting, atur ketiga environment variable sebelum build dan gunakan runtime server Next.js. Static export tidak menjalankan API. Ubah Site URL Auth sesuai domain, pakai HTTPS dan lakukan checklist staging sebelum rilis.

## Dokumen penting

- [Mulai dengan Antigravity](FLOWSPACE-START.md) dan [aturan agen](AGENTS.md)
- [PRD](docs/PRD.md), [status implementasi](docs/STATUS.md), [arsitektur aktual](docs/ARCHITECTURE.md)
- [Audit dan risiko](docs/SECURITY_AUDIT.md), [strategi tes](docs/TESTING.md), [hasil verifikasi](docs/VERIFICATION.md)
- [Clean code](docs/CLEAN_CODE.md), [penambahan fitur](docs/FEATURE.md), [maintenance](docs/MAINTENANCE.md)
- [Tampilan mobile](docs/images/mobile.png)

## Batas versi ini

MVP untuk pilot tim kecil. Ada satu board dan satu percakapan per proyek. Belum ada DM, thread, pengiriman email undangan otomatis, AI, billing, Gantt, approval, multi-drag atau impor demo. Tidak ada deployment otomatis. Dokumen workspace dibatasi 4 MiB, file terpisah maksimal 2 MiB. Tinjau batas skala dan kontrol produksi sebelum mengundang tim nyata.
