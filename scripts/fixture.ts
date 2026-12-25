import { createHash } from "node:crypto";
import type { Space, Project, Message } from "../src/lib/domain";
export const users = [
  "Alya Putri",
  "Bagas Raka",
  "Citra Dewi",
  "Dimas Adi",
  "Eka Sari",
  "Farah Ayu",
  "Gilang Bima",
  "Hana Safira",
].map((name, i) => ({
  name,
  email:
    "fs." +
    [
      "owner",
      "admin",
      "manager",
      "designer",
      "developer",
      "guest",
      "external",
      "invite",
    ][i] +
    "@example.com",
}));
export const seedTag = "flowspace-pilot-v1";
export const hash = (v: string) => createHash("sha256").update(v).digest("hex");
export function uid(key: string) {
  const h = hash(seedTag + "/" + key);
  return [
    h.slice(0, 8),
    h.slice(8, 12),
    "4" + h.slice(13, 16),
    "a" + h.slice(17, 20),
    h.slice(20, 32),
  ].join("-");
}
export const assetKey = uid("space0") + "/" + uid("diagram");
const plans = [
  [
    "Website Redesign",
    "Petakan alur halaman utama",
    "Susun naskah produk",
    "Audit aksesibilitas",
    "Desain hero responsif",
    "Integrasi form kontak",
    "Navigasi layar kecil",
    "Uji kontras warna",
    "Review metadata SEO",
    "Cek layout tablet",
    "Riset kompetitor",
    "Buat wireframe awal",
    "Siapkan repositori",
  ],
  [
    "Aplikasi Mobile",
    "Petakan onboarding",
    "Desain halaman profil",
    "Tulis pesan error",
    "Bangun navigasi tab",
    "Sinkronkan preferensi",
    "Form edit profil",
    "Uji mode gelap",
    "Validasi input telepon",
    "Cek alur keluar",
    "Inventaris ikon",
    "Tentukan grid",
    "Prototipe navigasi",
  ],
  [
    "Kampanye Peluncuran",
    "Susun kalender editorial",
    "Brief kreator",
    "Tentukan daftar media",
    "Produksi video teaser",
    "Tulis caption Instagram",
    "Buat banner promosi",
    "Review warna cetak",
    "Cek jadwal publikasi",
    "Periksa link kampanye",
    "Tentukan audiens",
    "Sepakati tema",
    "Siapkan folder aset",
  ],
  [
    "Portal Mitra",
    "Petakan hak akses",
    "Buat daftar vendor",
    "Susun panduan login",
    "Bangun formulir registrasi",
    "Integrasi data mitra",
    "Desain halaman laporan",
    "Uji ekspor CSV",
    "Review tabel transaksi",
    "Cek logo mitra",
    "Sepakati ruang lingkup",
    "Siapkan dataset",
    "Buat diagram alur",
  ],
  [
    "Operasional Internal",
    "Data kebutuhan tim",
    "Tulis SOP onboarding",
    "Jadwalkan pelatihan",
    "Buat panduan cuti",
    "Perbarui daftar aset",
    "Konfigurasi ruang rapat",
    "Review SOP",
    "Cek absensi pelatihan",
    "Konfirmasi anggaran",
    "Tetapkan PIC",
    "Tinjau proses lama",
    "Rangkum masukan",
  ],
];
const groups = [
  [0, 1, 2, 3, 4],
  [2, 0, 4],
  [1, 0, 3],
  [6, 0, 4],
  [6, 4],
];
const priorities = ["Urgent", "Tinggi", "Sedang", "Rendah"] as const;
const labels = [
  "UX",
  "Content",
  "QA",
  "Design",
  "Development",
  "Design",
  "Research",
  "Review",
  "QA",
  "Research",
  "Planning",
  "Setup",
];
export function fixtures(
  ids: string[],
  day: (n: number) => string,
  time: (minutes: number) => string,
  expires: number,
  inviteHash: string,
  attachment: boolean,
): Space[] {
  if (ids.length !== 8 || new Set(ids).size !== 8)
    throw Error("Diperlukan 8 user berbeda");
  return [
    [0, 1, 2, 3, 4, 5],
    [6, 0, 4],
  ].map((indices, w) => {
    const members: Space["members"] = {};
    for (const i of indices)
      members[ids[i]] = {
        id: ids[i],
        name: users[i].name,
        role:
          i === indices[0]
            ? "owner"
            : i === 1
              ? "admin"
              : i === 5
                ? "guest"
                : "member",
      };
    const s: Space = {
      id: uid("space" + w),
      version: 0,
      name: w ? "Mitra Timur · Seed" : "Studio Ruang · Seed",
      members,
      owner: ids[indices[0]],
      alerts: [],
      requests: [],
      invites: w
        ? []
        : [{ email: users[7].email, guest: false, hash: inviteHash, expires }],
      projects: [],
    };
    for (const j of w ? [3, 4] : [0, 1, 2]) {
      const [name, ...titles] = plans[j],
        people = groups[j].map((x) => ids[x]);
      const id = (key: string) => uid(j + "/" + key);
      const msg = (
        key: string,
        i: number,
        text: string,
        age: number,
      ): Message => ({
        id: id(key),
        time: time(-age),
        author: people[i % people.length],
        text,
      });
      const p: Project = {
        id: id("p"),
        name,
        roles: {},
        columns: ["To Do", "In Progress", "Review", "Done"].map((name, i) => ({
          id: id("c" + i),
          name,
          done: i === 3,
        })),
        messages: [],
        tasks: [],
        shares: {},
      };
      people.forEach(
        (person, i) => (p.roles[person] = i ? "member" : "manager"),
      );
      const chat = [
        "Selamat pagi, kita mulai sprint " + name + ".",
        "Tolong prioritaskan " + titles[3].toLowerCase() + ".",
        "Siap, saya buat tugasnya.",
        "Bagaimana progres " + titles[6].toLowerCase() + "?",
        "Draft sudah siap, mohon ditinjau.",
        "Tolong cek juga " + titles[7].toLowerCase() + ".",
        "Saya lanjutkan setelah review.",
        "Terima kasih, kita cek lagi besok.",
      ];
      p.messages = chat.map((text, i) => msg("m" + i, i, text, 5760 - i * 120));
      titles.forEach((title, i) => {
        const c = Math.floor(i / 3),
          task = id("t" + i);
        const assignees =
          i === 2
            ? []
            : Array.from(
                { length: i % 3 === 0 ? 2 : 1 },
                (_, k) => people[(i + k) % people.length],
              );
        const history = [
          msg(
            "h" + i,
            0,
            "Membuat tugas",
            i === 3 || i === 7 ? 4900 : 7200 + i,
          ),
        ];
        if (c)
          history.push(
            msg("move" + i, 0, "Memindahkan ke " + p.columns[c].name, 1400 + i),
          );
        p.tasks.push({
          id: task,
          title,
          column: p.columns[c].id,
          description:
            "Proyek " +
            name +
            ". " +
            title +
            ". Catat hasil, tautan pekerjaan dan poin yang perlu ditinjau sebelum penutupan.",
          priority: priorities[i % 4],
          label: labels[i],
          due: i === 2 ? "" : day([0, 3, 0, -2, 1, 4, 0, 2, 6, -1, -4, -7][i]),
          assignees,
          checks: [
            "Tinjau brief",
            "Kerjakan " + title.toLowerCase(),
            "Validasi bersama tim",
          ].map((text, k) => ({ text, done: k < c })),
          comments: [
            msg(
              "comment" + i,
              1,
              "Apakah hasil " + title.toLowerCase() + " sudah sesuai brief?",
              650 + i,
            ),
            msg(
              "reply" + i,
              0,
              [
                "Kita bahas di awal sprint.",
                "Sedang dikerjakan, saya kabari lagi.",
                "Menunggu pengecekan akhir.",
                "Sudah disetujui.",
              ][c],
              300 + i,
            ),
          ],
          history,
          files:
            attachment && j === 0 && i === 3
              ? [{ name: "FlowSpace-ERD.png", id: id("asset"), path: assetKey }]
              : [],
          ...(i === 3 || i === 7
            ? { source: p.messages[i === 3 ? 1 : 5].id }
            : {}),
          ...([3, 7, 10].includes(i)
            ? { cover: i === 3 ? "purple" : i === 7 ? "orange" : "green" }
            : {}),
        });
        for (const user of assignees)
          s.alerts.push({
            user,
            project: p.id,
            task,
            id: id("alert" + i + user),
            read: i >= 6,
          });
      });
      if (j === 0) p.shares[ids[5]] = [p.tasks[3].id, p.tasks[7].id];
      s.projects.push(p);
    }
    return s;
  });
}
export function build(
  ids: string[],
  code: string,
  now: Date,
  attachment = true,
) {
  const date = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta" });
  const at = (mins: number) => new Date(now.getTime() + mins * 60000);
  return fixtures(
    ids,
    (n) => date.format(at(n * 1440)),
    (n) => at(n).toISOString(),
    at(1440).getTime(),
    hash(code),
    attachment,
  );
}
