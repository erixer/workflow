# [FS-04] Modal pratinjau lampiran, konfirmasi hapus, dan alert sukses/error terstruktur

- Tanggal: 26 Desember 2026 | Status: Implementasi lokal (terverifikasi `lint`, `typecheck`, `npm test`, `npm run build`)
- Prompt: Buat modal khusus untuk pratinjau gambar yang sudah diunggah pada modal detail kartu, tambahkan alert sukses (tambah & update), konfirmasi hapus dalam modal, dan alert error di bagian bawah saat data gagal disimpan, disertai pengujian sesuai `AGENTS.md` dan `docs/`.
- Masalah & perilaku yang diharapkan: Sebelumnya pratinjau lampiran tampil inline di dalam form, hapus tugas memakai `window.confirm()` bawaan browser, dan pemberitahuan tidak membedakan status sukses tambah/update dengan error di bagian bawah modal. Kini pratinjau gambar/PDF dibuka di modal khusus (`dialog.preview-modal`), hapus tugas memakai modal konfirmasi (`dialog.confirm-modal` dengan tombol `Batal` & `Ya, hapus`), alert sukses tampil di bawah layar dengan pesan spesifik (`Tugas berhasil ditambahkan` / `Tugas berhasil diperbarui` / `Tugas berhasil dihapus` / `Lampiran berhasil ditambahkan`), dan alert error (`role="alert"`) tampil sticky di bagian bawah modal saat gagal simpan/unggah.
- Rekomendasi, alasan & batas lingkup: Memanfaatkan `<dialog>` native berlapis (top-layer HTML5) melalui varian `size="preview"` dan `size="confirm"` pada `Modal` serta helper murni `src/lib/feedback.ts`. Tidak mengubah skema database, RLS, maupun kontrak HTTP.
- Modul terdampak: `src/lib/feedback.ts`, `src/components/common.tsx`, `src/components/Workspace.tsx`, `src/components/Editor.tsx`, `src/app/globals.css`, `tests/feedback.test.ts`, `tests/app.spec.ts`.

## Kriteria penerimaan

| Kondisi awal | Tindakan | Hasil terukur | Bukti |
|---|---|---|---|
| Member melihat lampiran gambar di modal detail | Klik thumbnail atau tombol `Lihat` | Modal `dialog.preview-modal` terbuka menampilkan gambar besar + tombol `Unduh` dan `Tutup pratinjau`; menutup mengembalikan fokus | `src/components/Editor.tsx`, `tests/app.spec.ts` |
| Member menambah atau memperbarui tugas | Simpan tugas baru / ubah tugas | Alert sukses (`tone-success`) muncul dengan pesan `"Tugas berhasil ditambahkan"` atau `"Tugas berhasil diperbarui"` | `tests/feedback.test.ts`, `tests/app.spec.ts` |
| Member menekan tombol `Hapus` pada tugas | Klik `Hapus` → `Batal`, lalu `Hapus` → `Ya, hapus` | Modal `dialog.confirm-modal` tampil; `Batal` tidak menghapus; `Ya, hapus` menghapus dan menampilkan `"Tugas berhasil dihapus"` | `src/components/Editor.tsx`, `tests/app.spec.ts` |
| Simpan atau unggah lampiran gagal (validasi / konflik / jaringan) | Unggah file tidak valid atau gagal commit | Alert error merah (`role="alert"`, `.tone-error`) tampil di bagian bawah modal (`.modal-alert-dock`) | `tests/feedback.test.ts`, `tests/app.spec.ts` |

## Implementasi dan rilis

- Migrasi & kompatibilitas: Tidak ada perubahan database, RLS, atau kontrak API.
- Perintah tes: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, dan `npm run e2e` (pada build demo).
- Pemulihan: Perubahan UI murni yang dapat dikembalikan dengan revert satu commit tanpa berdampak pada data.
- Referensi: `docs/PRD.md` (FS-04), `docs/CLEAN_CODE.md`, `docs/TESTING.md`.
