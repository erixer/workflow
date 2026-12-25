# Menambah fitur dari prompt pendek

Contoh prompt “Sempurnakan filter PIC di board”. Filter dasar sudah ada di Workspace.tsx. Untuk latihan, tambahkan pilihan Saya dan dukungan URL.

1. Cari ID PRD, modul, query key, pola filter dan tes yang ada. Jika tidak ada ID, tulis usulan ID baru dan cek benturan nomor. Cari kebutuhan yang sudah dipenuhi agar tidak menggandakan fungsi.
2. Berikan satu rekomendasi dengan alasan dan trade-off. Untuk contoh ini, tampilkan filter Semua, Saya, Tanpa PIC dan anggota aktif proyek. Simpan pilihan di URL agar dapat dibagikan. Jangan sertakan email atau nama di URL.
3. Tentukan acceptance criteria sebelum implementasi. Contoh untuk FS-05 di bawah ini masih berupa usulan, belum menjadi perilaku MVP.
   - Ketika “Saya” dipilih, tampilkan semua kartu yang memuat ID pengguna termasuk kartu dengan dua PIC.
   - Ketika PIC tidak valid atau akses dicabut, hilangkan pilihan lama dan muat ulang daftar yang diizinkan.
   - Saat filter aktif, pindahkan kartu relatif terhadap anchor ID pada urutan lengkap. Jangan hitung ulang posisi menggunakan indeks daftar hasil filter. Sediakan aksi reset.
4. Ikuti satu alur dari model dan izin ke service, UI, tes dan dokumentasi. Gunakan data yang sudah ada bila memadai. Untuk risiko besar, sediakan cara menonaktifkan fitur sebelum mengubah perilaku utama.
5. Salin [template perubahan](changes/TEMPLATE.md) ke docs/changes/YYYY-MM-DD-nama.md untuk perubahan yang memengaruhi perilaku atau kontrak. Perbarui PRD dan STATUS sesuai hasil aktual. Dokumentasikan alasan jika memilih solusi berbeda.

## Contoh jawaban agen sebelum coding

“Saya sarankan memakai ID anggota di URL agar filter bisa dibagikan. Perubahan menyentuh query board dan posisi saat drag. Saya akan menguji kartu multi-PIC, akses dicabut dan pemindahan di antara kartu tersembunyi.”

Untuk prompt berupa pertanyaan, berhenti di rekomendasi dan bukti. Untuk prompt implementasi yang jelas, lanjutkan pekerjaan tanpa meminta pengguna mengulang konteks.
