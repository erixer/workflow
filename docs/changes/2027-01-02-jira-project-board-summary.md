# [FS-03 / FS-10] Tampilan dan fitur board proyek bergaya Jira (Summary, Issue Keys, Quick Avatar Filter, dan Tab Lampiran)

- Tanggal: 2 Januari 2027 | Status: Implementasi lokal (terverifikasi `lint`, `typecheck`, `npm test`, `npm run build`)
- Prompt: Menjadikan tampilan dan fitur pada board proyek seperti Jira (Summary dengan KPI, Status overview donut, Recent activity, Priority breakdown, Types of work, Team workload, Related projects, quick assignee avatar filter, kode tugas, dan tab Lampiran) sesuai `AGENTS.md` dan `docs/`.
- Masalah & perilaku yang diharapkan: Sebelumnya tab Dashboard hanya memuat 4 angka dasar dan satu progress bar, kartu board belum memiliki kode tugas (issue key), filter anggota harus membuka panel filter terlebih dahulu, dan belum ada tampilan ringkasan seluruh lampiran proyek. Kini:
  - Tab **Dashboard** menampilkan **Jira-style Project Summary** lengkap: 4 kartu KPI yang tetap bisa diurutkan per pengguna (`localStorage` dengan guard `try/catch`), **Ringkasan status** (SVG donut chart + legenda), **Aktivitas terbaru** (scrollable feed dengan tautan kode tugas yang membuka modal detail), **Distribusi prioritas** (vertical bar chart), **Jenis pekerjaan** (Tugas, Sub-tugas checklist, Dari chat), **Beban kerja tim** (distribusi per anggota & Tanpa PIC yang bisa diklik untuk filter), serta **Proyek terkait** untuk pindah cepat.
  - **Board** & **Daftar** menampilkan kode tugas deterministik (`WR-1`, `DEV-4`, dst.) dan **bar filter avatar cepat** (termasuk filter Tanpa PIC) di toolbar.
  - Tab **Lampiran** (khusus non-guest) menampilkan seluruh gambar & PDF pada proyek aktif lengkap dengan kode tugas dan tombol unduh aman (signed URL 60 detik di mode cloud).
- Rekomendasi, alasan & batas lingkup: Seluruh kalkulasi analitik diletakkan pada fungsi murni `src/lib/jira-summary.ts` tanpa menambah dependency chart eksternal maupun perubahan skema database/RLS. Data tetap bersumber dari snapshot `visible()` sehingga isolasi `guest` dan antar proyek privat terjaga penuh.
- Modul terdampak: `src/lib/jira-summary.ts`, `src/lib/store.ts`, `src/components/Views.tsx`, `src/components/Workspace.tsx`, `src/components/Board.tsx`, `src/app/globals.css`, `tests/jira-summary.test.ts`, `tests/app.spec.ts`.

## Kriteria penerimaan

| Kondisi awal | Tindakan | Hasil terukur | Bukti |
|---|---|---|---|
| Member membuka Board proyek | Lihat kode tugas dan klik avatar di quick filter | Setiap kartu menampilkan `WR-N`; klik avatar memfilter kartu secara langsung, klik ulang mengembalikan semua kartu | `tests/jira-summary.test.ts`, `tests/app.spec.ts` |
| Member membuka tab `Dashboard` | Tinjau seluruh widget ringkasan Jira | KPI (4 kartu reorderable), donut `Ringkasan status`, `Aktivitas terbaru`, `Distribusi prioritas`, `Jenis pekerjaan`, `Beban kerja tim`, dan `Proyek terkait` tampil akurat | `tests/jira-summary.test.ts`, `tests/app.spec.ts` |
| Member membuka tab `Lampiran` | Lihat daftar file proyek | Menampilkan file yang terlampir beserta kode tugas dan tombol `Unduh` | `tests/jira-summary.test.ts`, `tests/app.spec.ts` |
| Proyek kosong / Guest membuka proyek | Panggil `buildProjectSummary()` | Proyek kosong menghasilkan `0%` tanpa `NaN`; guest tidak melihat aktivitas, lampiran, atau tab `Lampiran` | `tests/jira-summary.test.ts`, `src/components/Workspace.tsx` |

## Implementasi dan rilis

- Migrasi & kompatibilitas: Tidak ada perubahan database, RLS, maupun kontrak API.
- Perintah tes: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, dan `npm run e2e` (pada build demo).
- Pemulihan: Perubahan tampilan & helper murni yang aman di-revert dalam satu commit.
- Referensi: `docs/PRD.md` (FS-03, FS-05, FS-10), `docs/CLEAN_CODE.md`, `docs/SECURITY_AUDIT.md`, `docs/TESTING.md`.
