# [FS-04] Modal detail kartu bergaya Trello dengan pratinjau lampiran dokumen dan gambar

- Tanggal: 25 Desember 2026 | Status: Implementasi lokal (terverifikasi `lint`, `typecheck`, `npm test`, `npm run build`)
- Prompt: Saat klik kartu tugas di board, tampilkan detail dalam modal bergaya Trello dengan dukungan melampirkan dan melihat detail dokumen atau gambar, disertai pengujian sesuai `AGENTS.md` dan `docs/`.
- Masalah & perilaku yang diharapkan: Sebelumnya detail tugas memakai side drawer sempit dan lampiran hanya berupa tombol teks unduh. Kini detail tugas tampil sebagai modal terpusat 2 kolom bergaya Trello (responsif 1 kolom pada layar kecil) dengan cover banner opsional, indikator daftar kolom, progres checklist, kartu lampiran dengan thumbnail gambar, dropzone unggah PNG/JPEG/PDF (maks 2 MB), serta pratinjau inline gambar/PDF dan tombol unduh.
- Rekomendasi, alasan & batas lingkup: Menggunakan `<dialog>` native (`Modal` di `src/components/common.tsx`) dengan pemulihan fokus saat ditutup, helper murni `src/lib/attachments.ts`, serta opsi `inline: true` pada `POST /api/space` (download) yang tetap melewati pemeriksaan `visible(s, u.id)` dan menerbitkan signed URL sementara 60 detik tanpa menyimpan URL di database. Guest tetap tidak dapat melihat lampiran, komentar, atau riwayat.
- Modul terdampak: `src/lib/attachments.ts`, `src/lib/store.ts`, `src/app/api/space/route.ts`, `src/components/common.tsx`, `src/components/Editor.tsx`, `src/components/Workspace.tsx`, `src/app/globals.css`, `tests/attachments.test.ts`, `tests/app.spec.ts`.

## Kriteria penerimaan

| Kondisi awal | Tindakan | Hasil terukur | Bukti |
|---|---|---|---|
| Member membuka kartu di Board | Klik kartu, unggah PNG dan PDF, klik pratinjau | Modal `dialog.trello-modal` terbuka, thumbnail PNG tampil, pratinjau inline gambar & PDF muncul, tombol Unduh tetap bekerja | `tests/attachments.test.ts`, `tests/app.spec.ts` |
| File > 2 MB atau MIME tidak didukung (mis. SVG) | Pilih/seret file ke dropzone | Ditolak di klien (`validateAttachmentFile`) dan di server (cek magic bytes + batas 2 MiB) tanpa menyimpan metadata | `tests/attachments.test.ts`, `src/app/api/space/route.ts` |
| Guest membuka kartu yang dibagikan | Klik kartu di Board | Modal hanya baca (`fieldset disabled`), bagian lampiran/komentar/riwayat tidak dirender dan `visible()` mengosongkan `files` | `src/components/Editor.tsx`, `tests/domain.test.ts` |

## Implementasi dan rilis

- Migrasi & kompatibilitas: Tidak ada perubahan skema database, RLS, atau bucket Storage. Opsi `inline` pada endpoint download bersifat opsional dan kompatibel mundur.
- Perintah tes: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, dan `npm run e2e` (pada build demo).
- Pemulihan: Perubahan UI dan opsi `inline` dapat dikembalikan dengan revert satu commit tanpa menyentuh data workspace maupun objek Storage.
- Referensi: `docs/PRD.md` (FS-04, FS-05), `docs/CLEAN_CODE.md`, `docs/SECURITY_AUDIT.md`, `docs/TESTING.md`.
