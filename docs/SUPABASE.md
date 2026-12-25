# Setup Supabase • dari demo ke dua akun

## 1. Database

Gunakan proyek Supabase pengembangan yang kosong. Buka SQL Editor dan jalankan seluruh [migrasi awal](../supabase/migrations/202612200001_flowspace.sql) sekali sebagai pemilik database. Jangan menjalankan ulang bila tabel sudah dibuat. Migrasi membutuhkan schema auth dan storage, role bawaan Supabase dan publication supabase_realtime. Periksa dua tabel fs_spaces dan fs_signals, trigger emit_change, publication untuk fs_signals dan bucket privat flowspace. Jika proyek sudah memiliki kebijakan Storage global, pastikan kebijakan tersebut tidak memberikan akses ke bucket ini.

## 2. Auth dan koneksi

Aktifkan login email dan password serta verifikasi email. Atur Site URL lokal ke http://localhost:3000 dan tambahkan URL deployment saat tersedia. Salin template dari root.

```sh
cp .env.example .env.local
```

| Variabel | Nilai |
|---|---|
| NEXT_PUBLIC_SUPABASE_URL | URL API proyek Supabase |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Publishable key proyek yang sama |
| SUPABASE_SECRET_KEY | Secret key backend di server Next.js saja |

Jangan menaruh secret di browser, git, screenshot atau prompt AI. Secret memberi hak tinggi. Gunakan secret dari pengaturan project yang sama. Jika key bocor, rotasi dan audit akses. Restart npm run dev. Untuk produksi, build ulang setelah mengubah nilai publik.

## 3. Uji dua akun di staging

1. Di browser A daftar dan verifikasi email. Login, buat workspace dan buka proyek pertama. Buat satu kartu.
2. Di browser B atau jendela privat, daftar akun lain dan verifikasi. B tidak boleh melihat proyek A.
3. A membuka Anggota, memasukkan email B lalu memilih Buat undangan. Kirim kode lewat kanal pribadi. Kode hanya ditampilkan saat pembuatan dan berlaku 24 jam. Jika hilang, buat ulang untuk email yang sama.
4. B memilih Gabung workspace dan memasukkan kode. A memilih proyek dan membuka Anggota. Ubah akses B dari Tanpa akses ke Member. B kini dapat melihat board tersebut.
5. A memindahkan kartu. Periksa perubahan di B tanpa reload. Uji dua perubahan serentak dan cek versi terbaru setelah konflik. Cek Realtime publication jika update hanya tampak setelah polling 20 detik.
6. A menugaskan B. Cek Inbox B, kirim pesan dan buat tugas. Coba unggah PNG kecil, lalu unduh dari akun lain yang memiliki izin.
7. Cabut akses proyek B. Periksa hasil setelah refresh, coba buka tugas lama dan pastikan URL baru untuk attachment tidak dapat dibuat. URL bertanda tangan lama bisa tetap berlaku maksimal 60 detik. Ulangi dengan guest dan gunakan tombol Bagikan di detail tugas untuk akses terbatas.

## 4. Diagnosis

| Gejala | Pemeriksaan |
|---|---|
| Demo tetap muncul | Pastikan file bernama .env.local di root, nilai publik sudah terisi dan build dijalankan ulang |
| Login berhasil tetapi workspace gagal dimuat | Verifikasi secret di server, migrasi dan email terkonfirmasi. Jangan mencetak token |
| Berhasil join tanpa proyek | Manager perlu memberi akses proyek atau membagikan task khusus guest |
| Upload ditolak | Periksa MIME, signature awal PNG/JPEG/PDF, batas 2 MiB dan bucket |
| Konflik versi | Tinjau state terbaru sebelum mengulang, termasuk perubahan anggota lain |
| Workspace penuh | Periksa octet_length(data::text) pada salinan aman. Migrasikan chat dan activity ke tabel terpisah sebelum menambah batas |

## 5. Pemulihan

Sebelum perubahan berikutnya, ambil backup database serta salinan objek privat terpisah. Uji restore di proyek isolasi. Gunakan migrasi korektif dan aplikasi kompatibel. Jangan menghapus tabel aktif untuk kembali ke demo. Mengosongkan seluruh variabel lokal dan memulai ulang cukup untuk kembali ke demo lokal.

Rujukan [API keys](https://supabase.com/docs/guides/api/api-keys), [Realtime](https://supabase.com/docs/guides/realtime/postgres-changes) dan [Storage](https://supabase.com/docs/guides/storage/security/access-control).

Untuk membuat data uji otomatis setelah migrasi, ikuti [panduan seed](SEED.md).
