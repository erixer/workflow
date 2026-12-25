# FlowSpace • Mulai di sini

Paket project v1 untuk Next.js, TypeScript dan Supabase. Baca [README](README.md) untuk menjalankan source dan [status](docs/STATUS.md) untuk menentukan pengembangan berikutnya.

## Pemasangan di Antigravity

1. Ekstrak ZIP ke folder sementara. Salin **isi** folder hasil ekstraksi ke root repo, sejajar dengan package.json jika sudah ada. Sertakan folder tersembunyi .agents. Di Finder tekan Cmd + Shift + titik untuk melihatnya. Gabungkan file yang sudah ada setelah membandingkan isinya.
2. Buka root repo sebagai workspace. [AGENTS.md](AGENTS.md) menjadi sumber aturan. [agent.md](agent.md) hanya penunjuk. [Aturan tambahan](.agents/rules/flowspace.md) memakai trigger always_on. Jangan menggandakan isi instruksi.
3. Buka percakapan baru dan kirim **Cek aturan untuk drag kartu. Jangan ubah file.** Harapkan FS-05, nama dokumen yang diperiksa dan contoh penolakan seperti guest tidak bisa memindahkan kartu.
4. Bila konteks tidak terbaca, cek lokasi root dan pengaturan Rules. Sebagai fallback gunakan “Baca AGENTS.md lalu kerjakan permintaan saya.” Lihat [panduan Antigravity](https://antigravity.google/docs/learn/prompting/).
5. Jalankan `node --test examples/unit/domain.test.mjs` dari root. Perintah ini menguji contoh saja. Instruksi agen membantu memandu pekerjaan. Gunakan CI dan pemeriksaan merge untuk penegakan teknis.

## Prompt harian

| Ketik | Respons yang diharapkan |
|---|---|
| Mulai MVP | Tinjau implementasi dan verifikasi fondasi yang ada |
| Sarankan fitur berikutnya | Baca progres aktual, urutkan manfaat dan biaya, tanpa edit |
| Tambah filter label | Ikuti pola filter PIC dan cek FS-05 |
| Fix kartu balik setelah drop | Reproduksi, periksa versi dan cache, tambah tes regresi |
| Audit akses guest | Laporkan bukti, risiko dan pemeriksaan tertunda tanpa mengubah akses |
| Refactor modul chat | Lindungi perilaku dengan tes lalu rapikan batas modul |
| Cek kesiapan rilis | Bandingkan kriteria MVP, hasil CI, audit dan rencana rollback |

## Peta dokumen

Mulai dari [status](docs/STATUS.md) dan [PRD](docs/PRD.md). Untuk implementasi gunakan [arsitektur](docs/ARCHITECTURE.md), [clean code](docs/CLEAN_CODE.md), [testing](docs/TESTING.md) dan [audit](docs/SECURITY_AUDIT.md). Untuk perubahan gunakan [fitur](docs/FEATURE.md), [maintenance](docs/MAINTENANCE.md) dan [template](docs/changes/TEMPLATE.md).

Rekomendasi awal adalah menguji dua workspace dengan dua akun, lalu memindahkan satu kartu dari dua sesi. Hasil ini menjadi dasar sebelum memperluas fitur chat.
