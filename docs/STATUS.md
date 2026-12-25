# Status FlowSpace • MVP 1.0 • 20 Desember 2026

Source tersedia di src/. Baca [verifikasi](VERIFICATION.md) untuk hasil lokal dan [setup](SUPABASE.md) untuk staging. Belum ada deployment atau verifikasi pada akun Supabase nyata.

| PRD | Implementasi | Batas |
|---|---|---|
| FS-01–02 | Pendaftaran dan login email, workspace, undangan 24 jam, role dan guest | Uji Auth nyata tertunda. Kode dibagikan manual. Belum ada reset password atau transfer owner |
| FS-03–05 | Proyek privat, satu board per proyek, kolom baru, drag kartu dan kolom, CRUD, checklist, komentar, lampiran dan riwayat | Belum ada arsip proyek, undo, multi-drag atau lintas proyek |
| FS-06–07 | Chat proyek, konversi pesan, sinyal refresh | Riwayat dibatasi pada UI. Belum ada thread dan DM. Tidak ada deep link publik ke pesan |
| FS-08–10 | Inbox penugasan, kalender, filter PIC, dashboard dan widget reorder | Layout tersimpan di browser. Kalender diedit lewat drawer. Target p95 belum diukur |

## Prioritas prompt “lanjutkan development”

1. Tinjau hasil verifikasi dan jalankan uji dua akun staging bila lingkungan yang diizinkan tersedia. Tanpa kredensial, tambah tes API terisolasi untuk kegagalan sesi dan konflik serta pertahankan mode demo.
2. Tutup risiko audit termasuk rate limiting, pencabutan sesi, proteksi upload dan pengujian pemulihan. Jangan menyatakan siap produksi hanya karena build lulus.
3. Ukur konflik write dan pertumbuhan JSONB sebelum menambah channel atau otomasi. Rencanakan migrasi relasional jika chat dan aktivitas mulai mendekati batas.

Setiap perubahan substantif mencatat tanggal, ID PRD, status, bukti dan langkah tersisa di docs/changes. Jangan mengulang scaffold ketika prompt menyebut MVP.

Paket seed v1 tersedia. Lihat [SEED.md](SEED.md) dan [DATABASE.md](DATABASE.md). Pengujian PGlite dan mock lokal tidak membuat akun di Supabase hosted.
