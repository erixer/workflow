# Aturan clean code dan review

## Saat mengubah kode

- Ikuti formatter dan lint repo. Gunakan TypeScript strict, unknown di batas eksternal dan validasi Zod sebelum bekerja dengan input. Hindari any, non-null assertion dan penonaktifan aturan global. Pengecualian harus lokal dengan alasan.
- Nama fungsi menjelaskan tindakan, misalnya moveTaskBefore. Bedakan taskId dan columnId. Gunakan union untuk state idle, pending, success dan error agar status tidak bertentangan.
- Komponen menangani tampilan, hook menangani interaksi, service menangani aturan domain, repository menangani I/O. Jangan menaruh query database di kartu atau menggandakan data server ke Zustand.
- Pilih fungsi murni untuk perhitungan. Terima waktu sebagai parameter. Jangan mutasi array dari cache. Gunakan ID stabil sebagai key. Hapus listener dan subscription saat scope berubah.
- Tangani error secara eksplisit. Sertakan kode error dan correlation ID yang aman. Jangan log token, isi chat atau URL privat. Jangan mengulang mutasi nonidempoten tanpa pengecekan.
- Pilih kolom query yang diperlukan, paginasi pesan dan hindari query per kartu. Tambahkan indeks berdasarkan pola akses dan pengukuran. Ukur sebelum menambah memoization atau library.
- Gunakan elemen semantik, label aksi, fokus kembali setelah drawer ditutup dan pengumuman pembaca layar setelah drop. Berikan opsi Pindahkan dan jangan mengandalkan warna saja.
- Hindari refactor unrelated. Komentar menjelaskan alasan, misalnya mengapa urutan diserialisasi. Pisahkan perubahan format massal dari perbaikan perilaku.

## Contoh keputusan review

Jika kartu memanggil Supabase langsung dan mengatur tiga state salinan, pindahkan perintah ke useMoveTask. Hook memanggil service, service memvalidasi input dan memanggil repository. Fungsi murni menghitung preview. Hanya hasil transaksi server yang menjadi urutan final.

## Checklist sebelum merge

- [ ] Diff sesuai kriteria PRD dan tidak merusak perubahan pengguna.
- [ ] Input kosong, izin ditolak, loading, retry dan kegagalan jaringan ditangani.
- [ ] Tidak ada perubahan skema tanpa migrasi, RLS dan tes terkait.
- [ ] Tes relevan, lint, typecheck dan build tercatat beserta kegagalan yang tersisa.
- [ ] Kontrak publik dan catatan perubahan mencerminkan perilaku baru.
