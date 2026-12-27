# [FS-01 / FS-02] Modal detail profil saat klik nama akun atau anggota

- Tanggal: 27 Desember 2026 | Status: Implementasi lokal (terverifikasi `lint`, `typecheck`, `npm test`, `npm run build`)
- Prompt: Membuat klik nama mengarah ke modal detail profil sesuai `AGENTS.md` dan `docs/`, lengkap dengan pengujiannya.
- Masalah & perilaku yang diharapkan: Sebelumnya nama pengguna di sidebar bawah, avatar header kanan atas, dan nama anggota pada tab `Anggota` hanya teks statis. Kini mengklik nama/avatar tersebut membuka modal **Detail profil** yang menampilkan nama, peran workspace, peran pada proyek aktif, email akun (khusus diri sendiri dari sesi Auth atau label mode demo), statistik tugas (`PIC aktif`, `Support aktif`, `Selesai`, `Terlambat`), daftar proyek yang diakses (dapat diklik untuk langsung membuka board proyek), dan tombol `Keluar` (khusus profil sendiri pada mode cloud).
- Rekomendasi, alasan & batas lingkup: Menggunakan fungsi murni `summarizeMemberProfile()` di `src/lib/profile.ts` yang membaca snapshot workspace terfilter (`visible`), sehingga tidak menambah permukaan API, tidak membocorkan email anggota lain, dan menjaga isolasi `guest`.
- Modul terdampak: `src/lib/profile.ts`, `src/components/ProfileModal.tsx`, `src/components/Workspace.tsx`, `src/components/Views.tsx`, `src/app/globals.css`, `tests/profile.test.ts`, `tests/app.spec.ts`.

## Kriteria penerimaan

| Kondisi awal | Tindakan | Hasil terukur | Bukti |
|---|---|---|---|
| Pengguna masuk ke workspace | Klik nama di sidebar bawah atau avatar di header | Modal `Detail profil` terbuka menampilkan nama, role workspace, role proyek aktif, statistik tugas, dan daftar proyek; tombol `Tutup` menutup modal dan memulihkan fokus | `tests/profile.test.ts`, `tests/app.spec.ts` |
| Member membuka halaman `Anggota` | Klik nama anggota lain | Modal `Detail profil` menampilkan ringkasan anggota tersebut tanpa menampilkan email sensitif | `src/components/ProfileModal.tsx`, `tests/app.spec.ts` |
| Guest membuka profil / nonanggota dicek | Panggil `summarizeMemberProfile()` pada `visible(s, guestId)` | Nonanggota mengembalikan `null`; guest hanya melihat profil sendiri dan proyek/tugas yang dibagikan | `tests/profile.test.ts` |

## Implementasi dan rilis

- Migrasi & kompatibilitas: Tidak ada perubahan database, RLS, maupun kontrak API.
- Perintah tes: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, dan `npm run e2e` (pada build demo).
- Pemulihan: Perubahan UI/helper murni yang aman di-revert dalam satu commit.
- Referensi: `docs/PRD.md` (FS-01, FS-02), `docs/CLEAN_CODE.md`, `docs/SECURITY_AUDIT.md`, `docs/TESTING.md`.
