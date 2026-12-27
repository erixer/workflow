# [FS-03] Hapus kolom board dan tata letak kolom dinamis dengan scroll 3 kartu

- Tanggal: 26 Desember 2026 | Status: Implementasi lokal (terverifikasi `lint`, `typecheck`, `npm test`, `npm run build`)
- Prompt: Menambahkan fitur hapus kolom pada board, memperlebar kolom agar tidak terlalu sempit, menyamakan tinggi kolom secara dinamis mengikuti isi kartu, dan membatasi tampilan 3 kartu per kolom dengan scroll vertikal untuk kartu selebihnya sesuai `AGENTS.md` dan `docs/`.
- Masalah & perilaku yang diharapkan: Sebelumnya kolom tidak bisa dihapus, lebar minimum kolom hanya 246px, tinggi board dipaksa penuh layar (`min-height: calc(100dvh - 295px)`), dan kartu menumpuk memanjang ke bawah tanpa scroll per kolom. Kini manager proyek dapat menghapus kolom kosong melalui modal konfirmasi (kolom berisi tugas atau kolom terakhir ditolak agar tidak menghapus data secara implisit), lebar kolom minimal 304px (maks 340px), semua kolom punya tinggi seragam yang dinamis mengikuti isi kartu, dan area kartu (`.lane-cards`) dibatasi setinggi ~3 kartu (`max-height: 468px`) dengan scroll vertikal otomatis untuk kartu ke-4 dst.
- Rekomendasi, alasan & batas lingkup: Menambahkan aksi `deleteColumn` khusus `manager` proyek pada `src/lib/domain.ts`, memperluas allowlist pesan validasi di `src/app/api/space/route.ts`, serta membungkus daftar kartu kolom dalam `.lane-cards`. Tidak mengubah skema database, RLS, maupun menghapus tugas secara implisit.
- Modul terdampak: `src/lib/domain.ts`, `src/lib/feedback.ts`, `src/app/api/space/route.ts`, `src/components/Board.tsx`, `src/app/globals.css`, `docs/ARCHITECTURE.md`, `tests/domain.test.ts`, `tests/feedback.test.ts`, `tests/app.spec.ts`.

## Kriteria penerimaan

| Kondisi awal | Tindakan | Hasil terukur | Bukti |
|---|---|---|---|
| Manager pada Board dengan kolom kosong baru | Klik tombol hapus kolom → `Ya, hapus` | Kolom terhapus, muncul alert `"Kolom berhasil dihapus"`, jumlah kolom berkurang 1 | `tests/domain.test.ts`, `tests/app.spec.ts` |
| Manager mencoba menghapus kolom yang masih berisi tugas atau kolom terakhir | Klik tombol hapus kolom / kirim `deleteColumn` | Ditolak di UI (pesan pindahkan/hapus tugas dulu) dan di domain (`Pindahkan atau hapus tugas di kolom ini dahulu` / `Minimal harus ada satu kolom`) | `tests/domain.test.ts`, `tests/app.spec.ts` |
| Member biasa (bukan manager) mengirim `deleteColumn` | Panggil `apply()` dengan role `member` | Ditolak dengan `"Akses ditolak"` | `tests/domain.test.ts` |
| Kolom memiliki 1–3 kartu vs ≥4 kartu | Tinjau lebar & tinggi kolom | Lebar kolom ≥304px di desktop, tinggi antar kolom seragam dinamis mengikuti isi, area `.lane-cards` scroll vertikal saat melebihi 3 kartu | `src/app/globals.css`, `tests/app.spec.ts` |

## Implementasi dan rilis

- Migrasi & kompatibilitas: Tidak memerlukan migrasi SQL; operasi `deleteColumn` kompatibel dengan struktur JSONB `public.fs_spaces`.
- Perintah tes: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, dan `npm run e2e` (pada build demo).
- Pemulihan: Dapat di-revert dalam satu commit tanpa perubahan database.
- Referensi: `docs/PRD.md` (FS-03, FS-05), `docs/ARCHITECTURE.md`, `docs/CLEAN_CODE.md`, `docs/SECURITY_AUDIT.md`, `docs/TESTING.md`.
