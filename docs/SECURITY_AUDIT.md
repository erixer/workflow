# Audit keamanan FlowSpace • lembar pemeriksaan

**Review lokal v1 • 20 Desember 2026.** Pemeriksaan kode, tes domain, API mock dan PostgreSQL lokal telah dilakukan. Kolom status di bawah mengacu pada verifikasi staging Supabase yang belum berjalan. Tidak ada pengujian terhadap sistem eksternal atau jaminan siap produksi.

## Temuan untuk pilot

| Prioritas | Bukti dan dampak | Penanganan dan retest |
|---|---|---|
| Tinggi sebelum akses publik | API space belum membatasi frekuensi per akun. Pengguna terdaftar dapat membuat banyak workspace atau menghabiskan kuota | Backend perlu membatasi request per akun dan IP di gateway. Verifikasi respons 429 dan isolasi antar pengguna |
| Tinggi sebelum akses publik | Kunci backend dapat melewati RLS. Otorisasi isi dokumen bergantung pada apply dan visible. Pengujian JWT nyata dan Storage privat masih tertunda | Pemilik backend menjalankan skenario A–E di staging. Tolak rilis bila data proyek lain terlihat atau guest dapat menulis |
| Sedang | File diperiksa dengan signature awal dan ukuran saja. Belum ada pemindaian malware. Kegagalan sesudah upload dapat meninggalkan objek tidak terpakai | Terapkan karantina dan pemindaian sebelum menerima file luar. Rekonsiliasi object key terhadap dokumen sebelum menghapus objek lama |
| Sedang | Perubahan izin bisa terlambat terlihat sampai refresh. URL unduh sementara bertahan sampai 60 detik | Uji sesi aktif sesudah pencabutan, turunkan masa URL bila perlu dan ukur waktu pembersihan UI |
| Sedang | History dapat ikut hilang ketika task dihapus. Belum ada log audit independen dan uji restore | Tambahkan log terpisah, kebijakan retensi serta latihan pemulihan sebelum menyimpan data penting |

Bukti SEC-01 dan SEC-02 tersedia di tests/domain.test.ts, tests/api.test.ts dan tests/migration.test.ts. Tes tersebut memeriksa batas anggota, role, masa undangan, respons tanpa token, grant tabel dan RLS sinyal pada lingkungan terisolasi. SEC-03 menggunakan mekanisme CAS di Route Handler, tanpa RPC move_task. Tinjau fungsi trigger fs_notify yang membatasi search_path. SEC-06 memakai Postgres Changes saja. SEC-08 memakai bearer token eksplisit dan tidak memakai cookie untuk mutasi API.

## Persiapan

Catat commit, versi migrasi, tanggal, pemeriksa dan lingkungan. Gunakan project lokal atau staging terisolasi dengan data sintetis. Siapkan A sebagai owner workspace W1, B sebagai member proyek P1, C sebagai member W2, D sebagai guest satu tugas dan E sebagai anggota W1 di luar P1. Gunakan sesi pengguna biasa untuk menguji kebijakan. Pisahkan fixture administratif. Jangan gunakan data produksi.

| ID | Kontrol dan pemeriksaan | Hasil yang diperlukan | Status |
|---|---|---|---|
| SEC-01 | Inventaris grants, RLS dan policies untuk semua tabel, view dan fungsi yang terekspos. Uji SELECT, INSERT, UPDATE dan DELETE sebagai B, C dan E | Hanya operasi yang diizinkan PRD berhasil. Penggantian workspace_id pada update ditolak. Tidak ada data berubah saat ditolak | Belum diuji |
| SEC-02 | Tinjau undangan, perubahan role, logout dan pencabutan anggota | Undangan kedaluwarsa atau digunakan ulang ditolak. Member tidak bisa menaikkan role. Owner terakhir terlindungi. Cache sesi lama hilang | Belum diuji |
| SEC-03 | Periksa RPC move_task, hak EXECUTE, search_path dan akses tabel langsung | Utamakan invoker. Jika definer diperlukan, batasi grant, gunakan nama objek berkualifikasi dan search_path aman, cek identitas eksplisit. Penulisan langsung tidak boleh melewati invariant | Belum diuji |
| SEC-04 | Periksa environment, bundle browser, log build dan error | Secret dan service_role hanya di backend tepercaya. Tidak ada secret di NEXT_PUBLIC_*, repo, pesan error atau log | Belum diuji |
| SEC-05 | Verifikasi bucket privat, kebijakan storage.objects dan otorisasi penerbitan URL | C, E dan guest tanpa izin tidak memperoleh file. Batasi ukuran, validasi isi serta tipe dan gunakan URL berumur pendek. Catat sisa masa akses URL yang sudah terbit | Belum diuji |
| SEC-06 | Periksa Postgres Changes, channel privat Broadcast dan Presence, reconnect dan pencabutan | C dan E tidak menerima event P1. Verifikasi aturan realtime.messages, matikan akses publik yang tidak diperlukan, ukur jeda pencabutan pada sesi aktif dan bersihkan cache | Belum diuji |
| SEC-07 | Review rendering chat, Markdown, nama file dan tautan | Teks tak tepercaya tidak dieksekusi. Sanitasi konten kaya, batasi skema tautan dan periksa audiens asal sebelum konversi chat | Belum diuji |
| SEC-08 | Tinjau mutasi berbasis cookie, validasi input, throttling dan retry | Origin dan proteksi CSRF sesuai jalur request. Pembatasan per akun berlaku untuk undangan, pesan dan upload. Retry valid tidak menggandakan data | Belum diuji |
| SEC-09 | Periksa lockfile, laporan dependency, backup dan log audit | Risiko dependency dievaluasi. Restore data sintetis berhasil di lingkungan terpisah. Perubahan izin tercatat tanpa rahasia | Belum diuji |

## Pelaporan

Setiap kontrol diberi status Lulus, Gagal, Belum diuji atau Tidak berlaku dengan alasan. Lampirkan bukti tersanitasi berupa path tes, hasil, role, kondisi awal dan keadaan database setelah aksi. Respons kosong bisa merupakan penolakan RLS yang benar. Pastikan tes positif juga berhasil agar kegagalan koneksi tidak terlihat seperti penolakan akses.

Untuk setiap temuan isi ID, kontrol, aset, dampak, kemungkinan, tingkat risiko, bukti, pemilik, mitigasi, target perbaikan dan hasil retest. Bedakan indikasi dari temuan terkonfirmasi. Kebocoran lintas tenant atau secret aktif memblokir rilis. Isolasi jalur terkait, rotasi kredensial terdampak melalui pengelola berwenang dan lakukan retest sebelum dibuka kembali. Kontrol kritis yang belum diuji tetap menjadi risiko terbuka.

## Rujukan resmi

- [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Supabase Realtime Authorization](https://supabase.com/docs/guides/realtime/authorization)
- [Supabase Storage Access Control](https://supabase.com/docs/guides/storage/security/access-control)
- [Supabase API keys](https://supabase.com/docs/guides/api/api-keys)
