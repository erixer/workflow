# [FS-05] Animasi drag and drop bergaya Trello pada board

- Tanggal: 25 Desember 2026 | Status: Selesai di lokal (`typecheck`, `lint`, `npm test` 22/22, dan `npm run build` lulus; `npm run e2e` menunggu build demo tanpa `.env.local` dan Chromium Playwright)
- Prompt: Menjadikan animasi drag-and-drop perpindahan kartu dan kolom seperti Trello beserta pengujiannya sesuai AGENTS.md dan dokumentasi proyek.
- Masalah & perilaku yang diharapkan: Sebelumnya saat kartu diseret, kartu asal hanya memudar di posisi lama dan target hanya menampilkan garis tipis tanpa pergeseran kartu lain. Kini overlay kartu/kolom miring ringan dengan bayangan melayang, slot placeholder bergeser langsung ke kolom/posisi tujuan, kartu di sekitarnya bergeser mulus (spring layout), dan kartu mendarat mulus saat dilepas.
- Rekomendasi, alasan & batas lingkup: Menggunakan `@dnd-kit/core` dan `motion/react` yang sudah terpasang tanpa menambah dependency baru. Perhitungan posisi preview dipisahkan ke fungsi murni (`src/lib/board-preview.ts`) agar tidak memutasi cache TanStack Query dan tetap memakai anchor ID penuh (`{ column, before }`) saat commit ke server. Tidak mengubah kontrak HTTP, domain `apply`, atau izin akses.
- Modul terdampak: `src/lib/board-preview.ts`, `src/components/Board.tsx`, `src/app/globals.css`, `tests/board-preview.test.ts`, `tests/app.spec.ts`.

## Kriteria penerimaan

| Kondisi awal | Tindakan | Hasil terukur | Bukti |
|---|---|---|---|
| Member pada Board dengan beberapa kolom | Seret kartu melintasi kartu lain atau kolom kosong | Overlay `.card.dragging` miring & terangkat, slot `.card.ghost` pindah live ke kolom tujuan, kartu lain bergeser mulus, setelah drop jumlah kartu tetap tanpa duplikat | `tests/board-preview.test.ts`, `tests/app.spec.ts` |
| Guest / nonanggota proyek | Mencoba menyeret kartu | `useDraggable` tetap `disabled: true`, tidak ada mutasi yang dikirim | `src/components/Board.tsx`, `tests/domain.test.ts` |
| Target tidak valid / drop di luar board / konflik versi | Lepas di luar area drop atau server menolak versi | State preview di-reset ke snapshot server tanpa mutasi tak sah; error/konflik tetap ditangani `Workspace.tsx` | `tests/board-preview.test.ts`, `src/components/Board.tsx` |
| Pengguna mengaktifkan `prefers-reduced-motion: reduce` | Seret dan lepas kartu | `<MotionConfig reducedMotion="user">` dan media query CSS mematikan animasi pegas/transisi | `src/components/Board.tsx`, `src/app/globals.css` |

## Implementasi dan rilis

- Migrasi & kompatibilitas: Tidak ada perubahan skema database, RLS, kontrak API, atau struktur cache.
- Perintah tes: `npm run typecheck`, `npm test` (`tests/board-preview.test.ts`), `npm run lint`, `npm run build`, dan `npm run e2e` (`tests/app.spec.ts`).
- Pemulihan: Perubahan terisolasi pada tampilan `Board.tsx`, gaya CSS, dan helper preview baru sehingga mudah dikembalikan dengan revert satu commit tanpa menyentuh data.
- Referensi: `docs/PRD.md` (FS-05), `docs/CLEAN_CODE.md`, `docs/TESTING.md`, `docs/STATUS.md`.
