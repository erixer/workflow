# FlowSpace • Product Requirements Document v1

Dokumen ini menetapkan target produk. Baca [status](STATUS.md) untuk membedakan fitur tersedia dari target pengembangan.

**Tujuan** — Tim bisa mengubah diskusi menjadi tugas, menentukan penanggung jawab, melihat progres dan mengecek tenggat dalam satu workspace. Alur utama harus bisa diselesaikan tanpa mouse.

**Masalah** — Keputusan dalam chat mudah terlewat. Kartu yang dipindah bersamaan bisa memperlihatkan status berbeda. Manajer kesulitan membedakan tugas aktif dari tugas terlambat.

## Indeks kebutuhan dan kriteria penerimaan

| ID | Kebutuhan pengguna | Bukti penerimaan MVP |
|---|---|---|
| FS-01 | Pengguna masuk dan keluar | Sesi valid membuka workspace yang diizinkan. Setelah logout, halaman privat dan cache sesi sebelumnya tidak menampilkan data |
| FS-02 | Owner membuat workspace dan mengundang rekan | Pembuat menjadi owner secara atomik. Undangan terikat penerima, masa berlaku dan role. Pemakaian kedua tidak membuat duplikat |
| FS-03 | Manager membuat proyek dan board | Tersedia To Do, In Progress, Review dan Done. Kolom dapat diurutkan. Proyek privat tidak muncul pada pencarian nonanggota |
| FS-04 | Member mengelola tugas | Judul wajib setelah trim. PIC harus anggota proyek. Deskripsi, prioritas, tenggat, checklist, komentar dan lampiran tersimpan. Perubahan status tercatat |
| FS-05 | Tim mengurutkan dan memindahkan kartu | Seret dalam kolom, antar kolom dan ke kolom kosong. Menu Pindahkan dan keyboard menghasilkan urutan sama. Setelah reload dan sinkronisasi dua sesi tidak ada duplikat |
| FS-06 | Anggota berdiskusi di channel proyek | Pesan tersimpan satu kali saat retry. Riwayat dapat dimuat bertahap. Setelah reconnect, pesan tertinggal diambil kembali. Nonanggota tidak menerima isi |
| FS-07 | Member mengubah pesan menjadi tugas | Form berisi cuplikan yang bisa diedit. Batal tidak menulis data. Konfirmasi membuat satu tugas dengan tautan sumber. MVP membatasi tujuan ke proyek dengan audiens yang sama |
| FS-08 | PIC menerima notifikasi | Assignment baru muncul satu kali di inbox PIC. Menandai dibaca hanya mengubah inbox sendiri. Tautan memeriksa ulang akses |
| FS-09 | Member melihat kalender | Tugas bertenggat muncul pada hari lokal yang tepat. Perubahan tanggal tercermin di drawer dan kalender. Menghapus tanggal mengeluarkan tugas dari kalender |
| FS-10 | Manager meninjau progres | Dashboard memfilter proyek dan PIC. Widget dapat diurutkan dan disimpan per pengguna. Jumlah kartu sesuai daftar yang dapat diakses. Tampilkan keadaan kosong ketika belum ada proyek |

## Hak akses usulan

| Aksi | Owner / Admin | Manager proyek | Member proyek | Guest |
|---|---|---|---|---|
| Kelola anggota workspace | Ya, transfer owner khusus owner | Tidak | Tidak | Tidak |
| Buat proyek | Ya | Ya sesuai peran workspace | Tidak | Tidak |
| Kelola kolom dan anggota proyek | Jika pengelola proyek | Ya | Tidak | Tidak |
| Baca, buat dan pindah task, kirim pesan | Jika anggota proyek | Ya | Ya | Hanya baca task yang dibagikan |
| Hapus proyek | Owner yang mengelola proyek | Tidak | Tidak | Tidak |

Role workspace dan proyek diperiksa terpisah. Setiap akses proyek membutuhkan keanggotaan workspace aktif. Guest tidak mewarisi akses channel atau lampiran privat dari tautan. Pertahankan minimal satu owner. Penghapusan proyek memakai arsip terlebih dahulu.

## Perilaku dan pengukuran

- Status berasal dari kolom. Kolom selesai ditandai secara eksplisit. Terlambat berarti belum selesai dan tanggal lokal sudah melewati due_date. Tugas tanpa tenggat tidak terlambat. Persentase selesai memakai jumlah task aktif nonarsip sebagai penyebut. Jika nol, tampilkan “Belum ada tugas”.
- Jika drop gagal, kembalikan posisi yang benar, tampilkan alasan dan pilihan coba lagi. Jika versi berubah, muat urutan server sebelum pengguna mengulang. Saat offline tampilkan status dan hentikan mutasi yang membutuhkan server.
- Semua layar utama punya kondisi loading, kosong, gagal dan akses ditolak. Uji 360 px serta desktop, tema terang/gelap, fokus terlihat, sentuhan dan reduced motion.
- Sasaran uji awal, belum diukur. Dengan 100 kartu dan dua sesi, p95 dari drop ke feedback lokal ≤100 ms dan dari commit ke tampilan sesi kedua ≤2 detik pada koneksi uji stabil. Catat lingkungan serta minimal 50 pemindahan.
- Ukur aktivasi sebagai proporsi workspace baru yang mengundang satu anggota dan menyelesaikan satu tugas dalam tujuh hari. Ukur konversi chat sebagai jumlah pembuatan berhasil dibagi jumlah form konversi dibuka. Gunakan ID anonim dan hindari isi pesan. Tetapkan target bisnis setelah baseline tersedia.

## Batas MVP

Termasuk alur FS-01 hingga FS-10. Direct message, voice, billing, AI, Gantt, otomasi, time tracking, approval kompleks, multi-drag dan drag lintas proyek masuk backlog. Prioritas rilis pertama adalah integritas tugas dan isolasi workspace.
