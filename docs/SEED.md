# Seed FlowSpace • panduan lokal dan staging

Gunakan **satu** dari dua cara di bawah. Gunakan Supabase pengembangan terpisah. Data contoh tidak masuk ke localStorage demo. Untuk instalasi lama yang sudah memiliki fs_spaces dan fs_signals, lewati migrasi awal.

## A. Seed lengkap menggunakan npm

1. Dari root project gunakan Node 24 dan jalankan npm ci. Bila database masih kosong, jalankan [migrasi awal](../supabase/migrations/202612200001_flowspace.sql) satu kali di Supabase SQL Editor. Gunakan file ini juga sebagai schema.sql.
2. Salin .env.example ke .env.local hanya jika .env.local belum ada. Masukkan nilai aktual dari proyek pengembangan. FLOWSPACE_SEED_TARGET harus persis sama dengan URL publik, tanpa slash akhir. Jangan pakai URL produksi.

~~~dotenv
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=isi_publishable_key
SUPABASE_SECRET_KEY=isi_secret_server
FLOWSPACE_SEED_TARGET=https://PROJECT_REF.supabase.co
~~~

3. Jalankan dari folder yang memuat package.json.

~~~sh
npm run db:seed
npm run dev
~~~

4. Buka .seed.local.json secara lokal. Setiap akun memiliki password acak yang berbeda. Field invitation berisi kode untuk Hana. File bersifat rahasia dan telah dikecualikan di .gitignore. Jangan unggah ke repo atau kirimkan isinya ke prompt AI. Hapus nilai FLOWSPACE_SEED_TARGET setelah selesai.
5. Buka http://localhost:3000 lalu masuk sebagai fs.owner@example.com. Pilih Studio Ruang · Seed. Gunakan jendela privat untuk akun kedua. Jalankan [verify.sql](../supabase/verify.sql) lewat SQL Editor untuk melihat jumlah awal.

Script membuat akun sintetis dengan email terkonfirmasi lewat Admin API, mengunggah diagram PNG ke bucket privat, lalu menulis dua dokumen workspace dalam satu batch. Hanya gunakan di lingkungan terisolasi. Tidak ada pengiriman email. Password dan kode aktif tidak disertakan di ZIP.

## B. SQL Editor saja

Gunakan bila sudah punya delapan akun Auth uji dengan email terkonfirmasi. Jalankan migrasi jika belum ada. Buka [seed.sql](../supabase/seed.sql) dan sesuaikan array emails pada bagian awal dengan delapan alamat email sesuai urutan tabel di bawah. Gunakan delapan akun berbeda. Jalankan seluruh script sebagai pemilik database. Jika Auth kosong, script melewati seed. Jika akun yang dibutuhkan hilang, transaksi gagal dan tidak menyimpan data parsial.

SQL tidak menulis langsung ke auth.users atau storage.objects. Untuk jalur ini, undangan dibuat manual dari Anggota dan lampiran dapat diunggah di detail tugas setelah login. SQL hanya menghubungkan diagram bila objek sudah ada pada path seed. Jangan menjalankan jalur B lebih dulu bila menginginkan seed penuh otomatis dari A.

## Akun, akses dan skenario uji

| Urutan | Email | Akses awal |
|---|---|---|
| 1 | fs.owner@example.com | Alya, owner Studio Ruang, manager Website Redesign, member dua proyek lain di Studio dan Portal Mitra |
| 2 | fs.admin@example.com | Bagas, admin Studio dan manager Kampanye Peluncuran, tidak punya akses Aplikasi Mobile |
| 3 | fs.manager@example.com | Citra, manager Aplikasi Mobile dan member Website Redesign |
| 4 | fs.designer@example.com | Dimas, member Website Redesign dan Kampanye Peluncuran |
| 5 | fs.developer@example.com | Eka, member di dua workspace dengan empat proyek |
| 6 | fs.guest@example.com | Farah, hanya dua kartu Website Redesign. Komentar, file dan chat disembunyikan |
| 7 | fs.external@example.com | Gilang, owner Mitra Timur dan manager dua proyek di sana. Tidak melihat Studio Ruang |
| 8 | fs.invite@example.com | Hana, belum bergabung. Gunakan kode invitation dalam 24 jam lalu berikan akses proyek secara terpisah |

## Data awal yang diharapkan

| Data | Studio Ruang | Mitra Timur | Total |
|---|---:|---:|---:|
| Keanggotaan dan sinyal | 6 | 3 | 9 |
| Proyek | 3 | 2 | 5 |
| Kolom | 12 | 8 | 20 |
| Tugas | 36 | 24 | 60 |
| Item checklist | 108 | 72 | 180 |
| Komentar | 72 | 48 | 120 |
| Riwayat | 63 | 42 | 105 |
| Pesan | 24 | 16 | 40 |
| Tugas asal chat | 6 | 4 | 10 |
| Notifikasi | 45 | 30 | 75 |
| Undangan aktif melalui npm | 1 | 0 | 1 |
| Lampiran melalui npm | 1 | 0 | 1 |

Ada anggota di dua workspace, jadi jumlah keanggotaan melebihi jumlah akun. Tiap proyek mempunyai tiga tugas per kolom, satu tugas tanpa PIC dan tanggal, satu tugas terlambat, serta tugas selesai dengan tenggat lampau. Tanggal relatif dihitung saat seed. Periksa invalid_columns, invalid_assignees dan missing_files di hasil verify.sql. Semuanya harus nol.

## Pengulangan, pemulihan dan perubahan

- ID workspace bersifat tetap. npm melewati proses jika kedua ID sudah ada, dan berhenti jika hanya ada satu. SQL menggunakan ON CONFLICT DO NOTHING. Pengulangan tidak mengembalikan perubahan manual ke kondisi awal.
- Akun Auth dan objek Storage berada di luar transaksi PostgreSQL. Jika proses gagal, perbaiki konfigurasi dan ulangi dengan file .seed.local.json yang sama. Script menolak akun lama yang tidak memiliki penanda seed yang sesuai. Jangan hapus akun atau file pengguna untuk menangani benturan.
- Jika undangan habis, buat undangan baru dari menu Anggota. Untuk memulai dari nol, gunakan proyek pengembangan baru dan simpan file kredensial sebelumnya di tempat aman. Paket ini tidak menyertakan reset destruktif.
- Ubah sumber data di scripts/fixture.ts, lalu jalankan npm run db:export untuk memperbarui seed.sql. Jalankan npm test dan npm run typecheck. Baca [kamus database](DATABASE.md) sebelum mengubah bentuk dokumen.

Rujukan [Supabase Admin createUser](https://supabase.com/docs/reference/javascript/auth-admin-createuser).
