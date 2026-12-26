# FlowSpace • struktur database Supabase

**Mulai dari [panduan seed](SEED.md).** DDL resmi ada di [migrasi awal](../supabase/migrations/202612200001_flowspace.sql). Versi ini mempertahankan skema FlowSpace MVP yang sudah ada. Tidak perlu migrasi tambahan jika tabel dan trigger sudah terpasang.

![Struktur database FlowSpace](../supabase/fixtures/FlowSpace-ERD.png)

Garis putus-putus menunjukkan hubungan logis tanpa foreign key PostgreSQL. Diagram dapat diedit dari [file Graphviz](../supabase/fixtures/FlowSpace-ERD.dot). Dalam PostgreSQL, hanya fs_signals.id yang memiliki foreign key eksplisit ke fs_spaces.id di antara dua tabel aplikasi. Kunci user di dalam JSONB mengacu ke UUID akun Supabase Auth. Database tidak otomatis membersihkan referensi JSON jika akun Auth dihapus.

## Tabel fisik dan akses

| Relasi | Kolom | Tipe | Ketentuan |
|---|---|---|---|
| public.fs_spaces | id | uuid | Primary key, satu per workspace |
| public.fs_spaces | version | integer | Wajib, default 0. Dipakai untuk compare-and-swap |
| public.fs_spaces | data | jsonb | Wajib, panjang representasi teks sampai 4.194.304 byte. Aplikasi mengisi id dan version yang sama dengan row |
| public.fs_signals | id | uuid | FK ke fs_spaces.id, ON DELETE CASCADE |
| public.fs_signals | reader | uuid | Bersama id menjadi primary key. Mengacu logis ke user |
| public.fs_signals | version | integer | Versi workspace yang terakhir diterbitkan |
| auth.users | id, email, email_confirmed_at | bawaan Supabase | Akun dibuat melalui Admin API atau dashboard |
| storage.buckets | id, public, file_size_limit | bawaan Supabase | Bucket flowspace privat, maksimum 2.097.152 byte per objek, PNG, JPEG dan PDF |
| storage.objects | bucket_id, name | bawaan Supabase | Object key sama dengan path file pada tugas. Upload melalui Storage API |

Kedua PK aplikasi membentuk indeks unik bawaan. Trigger emit_change memanggil fs_notify setelah INSERT atau UPDATE workspace. Trigger menyelaraskan sinyal anggota aktif. Jangan mengisi fs_signals secara manual. Publication supabase_realtime menerbitkan perubahan fs_signals.

RLS aktif pada kedua tabel aplikasi. Pengguna browser tidak punya grant pada fs_spaces. Akses baca/tulis data menggunakan endpoint server yang memeriksa sesi dan izin melalui visible dan apply. Role authenticated hanya dapat SELECT sinyal miliknya melalui policy members_read. Pemeriksaan akses di server tetap penting karena secret backend dapat melewati RLS.

## Kamus JSONB

Semua ID entitas merupakan UUID string. Urutan array columns dan tasks dipakai untuk menyusun board. Dalam satu kolom, urutan mengikuti hasil filter tasks berdasarkan column.

| Path di data | Bentuk dan relasi |
|---|---|
| id, name, owner, version | UUID workspace, nama, UUID pemilik dan versi integer |
| members | Map berdasarkan UUID user. Setiap nilai memuat id, name dan role owner, admin, member atau guest |
| projects[] | id, name, roles, columns, tasks, messages, shares |
| projects[].roles | Map dari UUID anggota ke manager atau member. Role workspace tidak memberi akses otomatis ke proyek |
| projects[].shares | Map dari UUID guest ke daftar ID tugas yang boleh dilihat |
| projects[].columns[] | id, name dan done boolean. Status selesai menggunakan done |
| projects[].messages[] | id, author berupa UUID anggota, text dan time ISO dalam UTC |
| projects[].tasks[] | id, title, description, label, priority, column, assignees, supporters (opsional), due, checks, comments, history, files serta source dan cover opsional |
| tasks[].column | ID kolom pada proyek yang sama |
| tasks[].assignees | Array UUID anggota proyek (penanggung jawab), boleh kosong |
| tasks[].supporters | Opsional, array UUID anggota proyek (support), boleh kosong |
| tasks[].priority | Rendah, Sedang, Tinggi atau Urgent |
| tasks[].due | Tanggal YYYY-MM-DD di Asia/Jakarta. String kosong berarti tanpa tenggat |
| tasks[].checks[] | text dan done. Persentase dihitung dari checklist yang selesai |
| tasks[].comments[], tasks[].history[] | Bentuk sama dengan Message. History merekam aksi tugas |
| tasks[].files[] | id, name dan path privat. Tidak memuat file biner atau signed URL |
| tasks[].source | ID pesan proyek asal untuk fitur Chat to Task |
| tasks[].cover | Kode tampilan purple, orange atau green |
| alerts[] | id, user, project, task dan read. User yang ditugaskan menerima notifikasi |
| invites[] | email, hash dari token, expires berupa epoch milidetik dan guest boolean |
| requests[] | Maksimal 200 pasangan user/request terbaru untuk deduplikasi. Awalnya kosong |

## Query laporan untuk SQL Editor

Gunakan pada proyek pengembangan dengan hak pemilik. Query berikut menghitung tugas per kolom termasuk kolom kosong tanpa membuka isi pesan.

~~~sql
select s.data->>'name' as workspace, p->>'name' as project,
       c->>'name' as status, count(t->>'id') as tasks
from public.fs_spaces s
cross join lateral jsonb_array_elements(s.data->'projects') p
cross join lateral jsonb_array_elements(p->'columns') c
left join lateral jsonb_array_elements(p->'tasks') t
  on t->>'column' = c->>'id'
group by s.id, p->>'id', c->>'id', 1, 2, 3
order by 1, 2, 3;
~~~

Untuk pilot kecil, perubahan versi satu workspace disimpan atomik. Pada penggunaan lebih besar, pertimbangkan pemisahan pesan dan aktivitas ke tabel terindeks bila ukuran mendekati batas atau konflik meningkat. Perubahan itu memerlukan migrasi dan adaptasi API.
