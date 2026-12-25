# Maintenance dan pemulihan

## Bug

Catat gejala, dampak, commit, lingkungan, peran dan langkah reproduksi minimal menggunakan data sintetis. Pisahkan penyebab terkonfirmasi dari dugaan. Buat tes gagal yang mewakili gejala, perbaiki penyebab terkecil, jalankan ulang dan catat hasilnya. Jika tidak dapat direproduksi, tambahkan pengamatan aman yang relevan dan nyatakan ketidakpastian.

**Contoh “kartu balik lagi setelah drag”** — Buka dua sesi di board yang sama. Catat ID permintaan sintetis, versi sebelum drop, respons RPC dan event yang diterima. Jika database sudah benar tetapi UI kembali, periksa cache dan urutan event. Jika versi berubah, refetch lalu tampilkan konflik. Jika ditolak oleh izin, periksa membership dan kebijakan. Jangan membuka akses umum untuk mengatasi error. Verifikasi kembali setelah reload dan reconnect.

## Refactor, upgrade dan performa

- Refactor menggunakan tes karakterisasi untuk mempertahankan kontrak. Pisahkan penambahan fitur dari migrasi teknis.
- Upgrade satu kelompok dependency terkait per perubahan. Periksa catatan rilis, lockfile dan kompatibilitas. Jalankan build serta smoke test login, board dan chat. Kembalikan manifest dan lockfile bersama bila perlu.
- Untuk performa, catat p50/p95, jumlah request, ukuran data dan perangkat. Bandingkan sebelum dan sesudah dengan skenario sama. Uji kembali isolasi cache.

## Migrasi dan rilis

1. Periksa target environment. Siapkan snapshot dan uji pemulihan pada salinan terisolasi. Catat pemilik rilis dan batas waktu pemulihan.
2. Tambah struktur kompatibel lebih dahulu, beserta FK, indeks, grant dan RLS. Terapkan di lokal dan staging. Jalankan tes akses positif dan negatif.
3. Pindahkan data secara bertahap dan idempoten. Bandingkan jumlah serta integritas per workspace. Alihkan pembacaan setelah hasil cocok. Tunda penghapusan struktur lama ke rilis terpisah.
4. Pantau error mutasi, latensi, gagal login dan duplikasi setelah rilis. Hentikan rollout bila ditemukan kebocoran, kehilangan data atau kegagalan alur utama. Nonaktifkan fitur atau kembali ke aplikasi kompatibel. Untuk data yang sudah ditulis, utamakan migrasi korektif teruji dan rekonsiliasi. Jangan otomatis menghapus tabel atau memulihkan snapshot di atas transaksi baru.
5. Catat insiden, periode dampak, tindakan, hasil retest dan langkah pencegahan. Perbarui STATUS dan catatan perubahan.

## Rutinitas usulan

Setiap PR memeriksa lint, tipe, unit dan integrasi terdampak. Setiap rilis memeriksa migrasi, RLS dan smoke test dua akun. Setiap bulan tinjau izin, dependency dan simulasi restore. Jadwal ini berupa rekomendasi dan belum dijalankan otomatis.
