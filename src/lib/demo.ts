import { project, space, today, uuid, type Fields, type Space } from "./domain";
export const me = {
  name: "Achmad Khoiri",
  id: "1d0d7301-c74d-4354-b284-63a2c62c1407",
};
export const blank: Fields = {
  title: "",
  description: "",
  priority: "Sedang",
  due: "",
  label: "",
  checks: [],
  assignees: [],
  supporters: [],
};
export function sample(): Space {
  const s = space("Studio Ruang", me);
  const p = s.projects[0];
  p.name = "Website Redesign";
  for (const name of [
    "Nadia Putri",
    "Raka Aditya",
    "Dina Laras",
    "Yusuf Ali",
  ]) {
    const id = uuid();
    s.members[id] = { id, name, role: "member" };
    p.roles[id] = "member";
  }
  const ids = Object.keys(s.members);
  const at = (offset: number) =>
    today(new Date(Date.now() + offset * 86400000));
  const message = (i: number, text: string) => ({
    text,
    id: uuid(),
    author: ids[i],
    time: new Date().toISOString(),
  });
  p.messages = [
    message(1, "Halo tim! Desain homepage sudah bisa direview."),
    message(2, "Tolong cek juga kontras navigasi di mobile."),
    message(0, "Siap, aku tambahkan ke board."),
  ];
  function add(
    col: number,
    title: string,
    label: string,
    priority: Fields["priority"],
    who: number[],
    offset: number,
    cover = "",
    checks = 0,
  ) {
    p.tasks.push({
      ...blank,
      id: uuid(),
      column: p.columns[col].id,
      title,
      description: "",
      label,
      priority,
      assignees: who.map((i) => ids[i]),
      due: at(offset),
      cover,
      comments: checks
        ? [message(1, "Aku siap bantu review setelah selesai.")]
        : [],
      checks: ["Kumpulkan referensi", "Buat draft", "Review tim", "Finalisasi"]
        .slice(0, checks)
        .map((text, i) => ({ text, done: i < 2 })),
      history: [message(0, "Membuat tugas")],
      files: [],
    });
  }
  add(
    0,
    "Riset kompetitor & inspirasi",
    "Research",
    "Sedang",
    [1, 0],
    3,
    "",
    3,
  );
  add(0, "Susun copy halaman produk", "Content", "Tinggi", [3], 4);
  add(0, "Audit aksesibilitas website", "UX", "Rendah", [4], 7);
  add(
    1,
    "Eksplorasi visual homepage",
    "Design",
    "Tinggi",
    [0, 1],
    2,
    "purple",
    4,
  );
  add(1, "Integrasi API autentikasi", "Development", "Sedang", [2], 5);
  add(1, "Komponen navigasi mobile", "Design", "Rendah", [0], 6);
  add(2, "Wireframe halaman pricing", "UX", "Sedang", [1, 2], 1, "", 4);
  add(2, "Ilustrasi halaman onboarding", "Design", "Tinggi", [1], 2, "orange");
  add(3, "Setup repositori frontend", "Development", "Sedang", [2], -2);
  add(
    3,
    "Finalisasi identitas visual",
    "Branding",
    "Tinggi",
    [0, 3],
    -1,
    "green",
  );
  add(3, "Dokumentasi brief", "Content", "Rendah", [3], -4);
  s.projects.push(
    project("Mobile App", me.id),
    project("Brand Campaign", me.id),
  );
  s.alerts = [
    {
      user: me.id,
      id: uuid(),
      project: p.id,
      task: p.tasks[3].id,
      read: false,
    },
  ];
  return s;
}
