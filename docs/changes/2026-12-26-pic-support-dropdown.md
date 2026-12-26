# [FS-04] Dropdown Penanggung jawab dan Support pada modal detail kartu

- Tanggal: 26 Desember 2026 | Status: Implementasi lokal (terverifikasi `lint`, `typecheck`, `npm test`, `npm run build`)
- Prompt: Pada modal detail kartu, ubah pemilih Penanggung jawab menjadi dropdown anggota dan tambahkan dropdown Support yang juga memilih dari anggota proyek, disertai pembaruan dokumentasi dan pengujian.
- Masalah & perilaku yang diharapkan: Sebelumnya Penanggung jawab ditampilkan sebagai daftar checkbox memanjang di sidebar dan belum ada pemisahan peran Support. Kini keduanya memakai dropdown anggota (`MemberPicker`) dengan chip anggota terpilih (ber-avatar + tombol hapus `×`) untuk memilih 0, 1, atau beberapa anggota proyek.
- Rekomendasi, alasan & batas lingkup: Menambahkan field opsional `supporters: z.array(id).max(30).optional()` di `src/lib/domain.ts` agar 100% kompatibel mundur dengan dokumen JSONB yang sudah tersimpan di `public.fs_spaces` tanpa migrasi SQL baru. Validasi izin server/domain tetap menegakkan bahwa setiap anggota di `supporters` wajib anggota proyek aktif (`p.roles[x]`), otomatis dibersihkan saat akses dicabut (`access: "none"` atau `remove`), dan dikosongkan pada proyeksi `visible()` untuk `guest`.
- Modul terdampak: `src/lib/domain.ts`, `src/lib/demo.ts`, `src/components/Editor.tsx`, `src/app/globals.css`, `docs/DATABASE.md`, `tests/domain.test.ts`, `tests/app.spec.ts`.

## Kriteria penerimaan

| Kondisi awal | Tindakan | Hasil terukur | Bukti |
|---|---|---|---|
| Member membuka detail kartu di modal Trello | Pilih anggota pada dropdown `Penanggung jawab` dan `Support`, lalu klik `Simpan tugas` | Kedua daftar tersimpan terdeduplikasi, tetap ada setelah reload, dan anggota baru menerima notifikasi penugasan tanpa duplikat | `tests/domain.test.ts`, `tests/app.spec.ts` |
| Input `supporters` berisi UUID nonanggota proyek atau guest | Kirim mutasi `save` | Ditolak oleh `apply()` tanpa mengubah state | `tests/domain.test.ts` |
| Akses proyek anggota dicabut (`access: "none"`) atau dikeluarkan (`remove`) | Cabut akses anggota yang tercatat sebagai support | UUID otomatis dihapus dari `tasks[].supporters` | `tests/domain.test.ts` |
| Guest membuka tugas yang dibagikan | Baca snapshot via `visible()` | `supporters` dan `assignees` dikosongkan (`[]`), dropdown tidak dirender | `tests/domain.test.ts`, `src/components/Editor.tsx` |

## Implementasi dan rilis

- Migrasi & kompatibilitas: Tidak memerlukan migrasi SQL baru; field `tasks[].supporters` opsional pada JSONB `public.fs_spaces` dengan fallback `[]`.
- Perintah tes: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, dan `npm run e2e` (pada build demo).
- Pemulihan: Perubahan UI dan field opsional aman di-revert tanpa merusak data tugas eksisting.
- Referensi: `docs/PRD.md` (FS-04, FS-08), `docs/DATABASE.md`, `docs/CLEAN_CODE.md`, `docs/SECURITY_AUDIT.md`, `docs/TESTING.md`.
