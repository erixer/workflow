# Arsitektur FlowSpace v1

## Jalur data

1. src/app/page.tsx menginisialisasi sesi dan QueryClient. src/components/Workspace.tsx mengelola pilihan workspace, proyek, filter dan perintah. Zustand menyimpan view aktif. TanStack Query menyimpan snapshot terfilter untuk akun aktif.
2. Board.tsx mengubah gerakan dnd-kit menjadi operasi move atau order. Editor.tsx menangani formulir dan Views.tsx memuat daftar, chat, kalender, dashboard dan anggota. common.tsx memuat modal dan avatar.
3. src/lib/store.ts memilih adapter localStorage atau HTTP. src/lib/domain.ts berisi kontrak Zod, pemeriksaan peran, fungsi visible untuk proyeksi baca dan apply untuk mutasi. src/lib/demo.ts memuat fixture lokal.
4. GET dan POST di src/app/api/space/route.ts memvalidasi bearer token menggunakan Supabase Auth. Identitas diambil dari hasil validasi, tidak dari body. Backend memakai secret untuk membaca dan menulis dokumen. Semua perubahan isi dokumen harus melalui apply. Jangan mengirim dokumen mentah ke browser.
5. Supabase Realtime mengirim sinyal perubahan ke user aktif. Klien memuat ulang snapshot dari server dan polling tiap 20 detik membantu saat event terlewat. Di demo, event storage memperbarui tab origin yang sama.

## Penyimpanan

| Objek | Kontrak |
|---|---|
| fs_spaces | Satu row per workspace. UUID primary key, version integer dan data JSONB maksimum 4 MiB. Tidak ada grant baca/tulis browser. RLS aktif. Server dengan hak tinggi wajib menegakkan izin |
| fs_signals | Kunci gabungan workspace dan reader. Trigger memperbarui versi per anggota. SELECT dibatasi RLS berdasarkan auth.uid(). Tidak ada isi chat atau kartu |
| flowspace | Bucket privat untuk JPEG, PNG dan PDF sampai 2 MiB. Object key acak, URL unduh sementara 60 detik |
| localStorage | flowspace-v1 berisi data demo. Tema dan urutan widget disimpan di browser. Urutan dashboard dipisah per user dan workspace |

Satu workspace menyimpan owner, members, invites, projects, alerts dan daftar ringkas request. Setiap project menyimpan roles, columns, tasks, messages serta shares untuk guest. Status kartu berasal dari column dan done. Urutan kartu berasal dari array tugas setelah filter kolom. Satu channel dipakai seluruh anggota proyek. Tanggal tenggat menggunakan YYYY-MM-DD di Asia/Jakarta. Waktu aktivitas memakai ISO UTC.

## Kontrak HTTP

- GET /api/space mengembalikan Space[] dari visible. Guest hanya menerima detail terbatas kartu yang dibagikan. Anggota nonproyek tidak menerima konten proyek tersebut.
- POST /api/space menerima JSON. Untuk membuat workspace gunakan create berisi nama. Untuk mengunduh gunakan workspace dan download berisi ID file. Untuk mutasi gunakan workspace, project opsional, version, request UUID dan op sesuai action di domain.ts. Upload mengirim bytes base64 terpisah.
- Operasi yang tersedia adalah project, invite, join, remove, admin, access, share, column, deleteColumn, order, save, move, message, file, delete dan read. Undangan memakai kode workspaceUUID.tokenUUID. Server menyimpan digest token, email dan waktu kedaluwarsa. Keanggotaan workspace tidak otomatis memberikan akses proyek.
- Saat move, berikan task, column dan before berisi ID kartu tujuan atau null untuk akhir. Jika drop pada kartu, sisipkan di depannya. Jika drop pada area kolom kosong, taruh di akhir. Jangan gunakan indeks hasil filter.
- UI memproses satu perintah aktif dan menampilkan preview optimistis untuk move/order. Server membandingkan versi lama sebelum update. Versi naik satu bersama perubahan dan event trigger. Konflik mengembalikan error, UI memuat ulang. UUID operasi yang sama dari aktor yang sama diabaikan selama masih termasuk 200 operasi terakhir. Setiap tindakan baru dari UI menghasilkan UUID baru. Verifikasi status setelah timeout sebelum mengulang.

## Batas dan keputusan selanjutnya

Satu update menulis ulang dokumen workspace. Edit chat dan board bisa bertabrakan. History dan chat menambah ukuran data, sedangkan pagination chat sekarang hanya di UI. Untuk banyak pengguna, pisahkan messages, activities, memberships dan tasks ke tabel relasional ber-RLS, indeks workspace_id dan project_id, lalu terapkan transaksi per board dan pagination server. Uji pemindahan data bertahap sesuai MAINTENANCE.md. Jangan menerapkan rancangan lanjutan tanpa benchmark dan rencana migrasi.
