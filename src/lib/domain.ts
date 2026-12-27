import { z } from "zod";
const id = z.string().uuid();
const name = z.string().trim().min(1).max(120);
const line = z.string().trim().min(1).max(3000);
export const priorities = ["Rendah", "Sedang", "Tinggi", "Urgent"] as const;
const fields = z.object({
  title: name,
  description: z.string().max(5000),
  priority: z.enum(priorities),
  label: z.string().trim().max(30),
  due: z.union([z.literal(""), z.iso.date()]),
  assignees: z.array(id).max(30),
  supporters: z.array(id).max(30).optional(),
  checks: z.array(z.object({ text: name, done: z.boolean() })).max(80),
});
export type Fields = z.infer<typeof fields>;
export type Person = { id: string; name: string };
export type Message = {
  id: string;
  author: string;
  text: string;
  time: string;
};
export type Attachment = { id: string; name: string; path: string };
export type Task = Fields & {
  id: string;
  column: string;
  comments: Message[];
  history: Message[];
  files: Attachment[];
  cover?: string;
  source?: string;
};
export type Project = {
  id: string;
  name: string;
  roles: Record<string, "manager" | "member">;
  columns: { id: string; name: string; done: boolean }[];
  tasks: Task[];
  messages: Message[];
  shares: Record<string, string[]>;
};
export type Space = {
  id: string;
  name: string;
  owner: string;
  members: Record<
    string,
    Person & { role: "owner" | "admin" | "member" | "guest" }
  >;
  projects: Project[];
  invites: { email: string; hash: string; expires: number; guest: boolean }[];
  alerts: {
    user: string;
    project: string;
    task: string;
    read: boolean;
    id: string;
  }[];
  version: number;
  requests: string[];
};
export const action = z.discriminatedUnion("type", [
  z.object({ type: z.literal("project"), name }),
  z.object({
    type: z.literal("invite"),
    email: z.email().max(254),
    guest: z.boolean(),
  }),
  z.object({ type: z.literal("join"), code: id }),
  z.object({ type: z.literal("remove"), user: id }),
  z.object({ type: z.literal("admin"), user: id }),
  z.object({
    type: z.literal("access"),
    user: id,
    role: z.enum(["manager", "member", "none"]),
  }),
  z.object({ type: z.literal("share"), user: id, task: id }),
  z.object({ type: z.literal("column"), name }),
  z.object({ type: z.literal("deleteColumn"), column: id }),
  z.object({ type: z.literal("order"), column: id, before: id.nullable() }),
  z.object({
    type: z.literal("save"),
    task: id.optional(),
    column: id,
    fields,
    source: id.optional(),
  }),
  z.object({
    type: z.literal("move"),
    task: id,
    column: id,
    before: id.nullable(),
  }),
  z.object({ type: z.literal("message"), text: line, task: id.optional() }),
  z.object({ type: z.literal("file"), task: id, filename: name }),
  z.object({ type: z.literal("delete"), task: id }),
  z.object({ type: z.literal("read") }),
]);
export type Action = z.infer<typeof action>;
export const command = z.object({
  workspace: id,
  project: id.optional(),
  version: z.number().int().nonnegative(),
  request: id,
  op: action,
});
export type Command = z.infer<typeof command>;
export const uuid = () => crypto.randomUUID();
export function project(name: string, user: string): Project {
  return {
    id: uuid(),
    name,
    roles: { [user]: "manager" },
    columns: ["To Do", "In Progress", "Review", "Done"].map((name, i) => ({
      name,
      id: uuid(),
      done: i === 3,
    })),
    tasks: [],
    messages: [],
    shares: {},
  };
}
export function space(name: string, u: Person): Space {
  return {
    id: uuid(),
    name,
    owner: u.id,
    members: { [u.id]: { ...u, role: "owner" } },
    projects: [project("Proyek pertama", u.id)],
    invites: [],
    alerts: [],
    version: 0,
    requests: [],
  };
}
export const today = (now = new Date()) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta" }).format(now);
export const done = (p: Project, t: Task) =>
  p.columns.some((c) => c.id === t.column && c.done);
export const late = (p: Project, t: Task, date: string) =>
  !!t.due && t.due < date && !done(p, t);
export const canManage = (s: Space, user: string) =>
  ["owner", "admin"].includes(s.members[user]?.role);
function requireThat(value: unknown, msg = "Akses ditolak"): asserts value {
  if (!value) throw Error(msg);
}
export function visible(input: Space, user: string): Space {
  const s = structuredClone(input);
  const me = s.members[user];
  requireThat(me);
  s.invites = [];
  s.requests = [];
  s.projects = s.projects.filter(
    (p) => p.roles[user] || p.tasks.some((t) => p.shares[user]?.includes(t.id)),
  );
  for (const p of s.projects) {
    if (!p.roles[user]) {
      p.tasks = p.tasks
        .filter((t) => p.shares[user].includes(t.id))
        .map((t) => ({
          ...t,
          comments: [],
          files: [],
          history: [],
          source: undefined,
          assignees: [],
          supporters: [],
        }));
      p.messages = [];
      p.roles = {};
    }
    if (p.roles[user] !== "manager") p.shares = {};
  }
  s.alerts = s.alerts.filter(
    (a) =>
      a.user === user &&
      s.projects.some(
        (p) => p.id === a.project && p.tasks.some((t) => t.id === a.task),
      ),
  );
  if (me.role === "guest") s.members = { [user]: me };
  return s;
}
export function reorder<T extends { id: string }>(
  list: T[],
  key: string,
  before: string | null,
) {
  const index = list.findIndex((t) => t.id === key);
  requireThat(index >= 0, "Item tidak ditemukan");
  if (key === before) return;
  const [item] = list.splice(index, 1);
  const next =
    before === null ? list.length : list.findIndex((t) => t.id === before);
  requireThat(next >= 0, "Tujuan berubah");
  list.splice(next, 0, item);
}
export function apply(
  input: Space,
  cmd: Command,
  u: Person,
  context: { email?: string; hash?: string; file?: string } = {},
  now = new Date(),
) {
  const s = structuredClone(input),
    a = cmd.op,
    user = u.id,
    me = s.members[user];
  requireThat(s.id === cmd.workspace);
  if (a.type !== "join") requireThat(me);
  const key = user + "/" + cmd.request;
  if (s.requests.includes(key)) return s;
  requireThat(
    a.type === "join" || s.version === cmd.version,
    "Konflik versi. Data dimuat ulang, silakan ulangi.",
  );
  const stamp = (text: string) => ({
    text,
    author: user,
    id: uuid(),
    time: now.toISOString(),
  });
  if (a.type === "join") {
    const invite = s.invites.find(
      (i) =>
        i.hash === context.hash &&
        i.email === context.email?.toLowerCase() &&
        i.expires > now.getTime(),
    );
    requireThat(
      !me && invite,
      "Undangan tidak valid, sudah dipakai atau akun sudah bergabung.",
    );
    s.members[user] = { ...u, role: invite.guest ? "guest" : "member" };
    s.invites = s.invites.filter((i) => i !== invite);
  } else if (a.type === "invite") {
    requireThat(canManage(s, user) && context.hash);
    s.invites = s.invites.filter(
      (i) => i.expires > now.getTime() && i.email !== a.email.toLowerCase(),
    );
    s.invites.push({
      email: a.email.toLowerCase(),
      hash: context.hash,
      expires: now.getTime() + 86400000,
      guest: a.guest,
    });
  } else if (a.type === "project") {
    requireThat(
      canManage(s, user) || s.projects.some((p) => p.roles[user] === "manager"),
    );
    s.projects.push(project(a.name, user));
  } else if (a.type === "admin") {
    requireThat(
      user === s.owner &&
        s.members[a.user] &&
        a.user !== user &&
        s.members[a.user].role !== "guest",
    );
    s.members[a.user].role =
      s.members[a.user].role === "admin" ? "member" : "admin";
  } else if (a.type === "remove") {
    requireThat(
      canManage(s, user) &&
        a.user !== s.owner &&
        user !== a.user &&
        s.members[a.user] &&
        (s.members[a.user].role !== "admin" || user === s.owner),
    );
    for (const p of s.projects) {
      delete p.roles[a.user];
      delete p.shares[a.user];
      requireThat(
        Object.values(p.roles).includes("manager"),
        "Tunjuk manager pengganti dahulu",
      );
      for (const t of p.tasks) {
        t.assignees = t.assignees.filter((x) => x !== a.user);
        if (t.supporters) t.supporters = t.supporters.filter((x) => x !== a.user);
      }
    }
    delete s.members[a.user];
    s.alerts = s.alerts.filter((n) => n.user !== a.user);
  } else if (a.type === "read") {
    s.alerts.filter((n) => n.user === user).forEach((n) => (n.read = true));
  } else {
    const p = s.projects.find((p) => p.id === cmd.project);
    requireThat(p && p.roles[user] && me.role !== "guest");
    const manager = p.roles[user] === "manager";
    if (a.type === "access") {
      requireThat(
        manager && s.members[a.user] && s.members[a.user].role !== "guest",
      );
      if (a.role === "none") {
        delete p.roles[a.user];
        for (const t of p.tasks) {
          t.assignees = t.assignees.filter((x) => x !== a.user);
          if (t.supporters)
            t.supporters = t.supporters.filter((x) => x !== a.user);
        }
        s.alerts = s.alerts.filter(
          (n) => n.project !== p.id || n.user !== a.user,
        );
      } else p.roles[a.user] = a.role;
      requireThat(
        Object.values(p.roles).includes("manager"),
        "Harus ada manager",
      );
    } else if (a.type === "share") {
      requireThat(
        manager &&
          s.members[a.user]?.role === "guest" &&
          p.tasks.some((t) => t.id === a.task),
      );
      const ids = p.shares[a.user] || [];
      p.shares[a.user] = ids.includes(a.task)
        ? ids.filter((x) => x !== a.task)
        : [...ids, a.task];
    } else if (a.type === "column") {
      requireThat(manager);
      p.columns.push({ id: uuid(), name: a.name, done: false });
    } else if (a.type === "deleteColumn") {
      requireThat(manager);
      const col = p.columns.find((c) => c.id === a.column);
      requireThat(col, "Kolom tidak ditemukan");
      requireThat(p.columns.length > 1, "Minimal harus ada satu kolom");
      requireThat(
        !p.tasks.some((t) => t.column === a.column),
        "Pindahkan atau hapus tugas di kolom ini dahulu",
      );
      p.columns = p.columns.filter((c) => c.id !== a.column);
    } else if (a.type === "order") {
      requireThat(manager);
      reorder(p.columns, a.column, a.before);
    } else if (a.type === "message" && !a.task) {
      p.messages.push(stamp(a.text));
    } else {
      const t = p.tasks.find((t) => t.id === a.task);
      if (a.type === "save") {
        const supporters = [...new Set(a.fields.supporters || [])];
        requireThat(
          p.columns.some((c) => c.id === a.column) &&
            a.fields.assignees.every((x) => !!p.roles[x]) &&
            supporters.every((x) => !!p.roles[x]),
        );
        requireThat(
          !a.source ||
            (!a.task &&
              p.messages.some((m) => m.id === a.source) &&
              !p.tasks.some((t) => t.source === a.source)),
          "Pesan sudah dikonversi atau tidak ditemukan",
        );
        const task = t || {
          ...a.fields,
          id: uuid(),
          column: a.column,
          files: [],
          comments: [],
          history: [] as Message[],
          source: a.source,
        };
        if (a.task) requireThat(t);
        else p.tasks.push(task);
        const prevPeople = new Set([
          ...(t?.assignees || []),
          ...(t?.supporters || []),
        ]);
        for (const id of new Set([...a.fields.assignees, ...supporters]))
          if (!prevPeople.has(id))
            s.alerts.push({
              id: uuid(),
              user: id,
              task: task.id,
              project: p.id,
              read: false,
            });
        task.history.push(
          stamp(
            !t
              ? "Membuat tugas"
              : t.column !== a.column
                ? "Memindahkan ke " +
                  p.columns.find((c) => c.id === a.column)?.name
                : "Memperbarui tugas",
          ),
        );
        Object.assign(task, a.fields, {
          column: a.column,
          assignees: [...new Set(a.fields.assignees)],
          supporters,
        });
      } else {
        requireThat(t, "Tugas tidak ditemukan");
        if (a.type === "move") {
          const c = p.columns.find((c) => c.id === a.column);
          requireThat(
            c &&
              (!a.before ||
                p.tasks.some(
                  (t) => t.id === a.before && t.column === a.column,
                )),
            "Tujuan tidak valid",
          );
          reorder(p.tasks, t.id, a.before);
          t.column = a.column;
          t.history.push(stamp("Memindahkan ke " + c.name));
        } else if (a.type === "message") t.comments.push(stamp(a.text));
        else if (a.type === "file") {
          requireThat(context.file);
          t.files.push({ id: uuid(), path: context.file, name: a.filename });
        } else if (a.type === "delete") {
          p.tasks = p.tasks.filter((x) => x !== t);
          s.alerts = s.alerts.filter((n) => n.task !== t.id);
          for (const k in p.shares)
            p.shares[k] = p.shares[k].filter((x) => x !== t.id);
        }
      }
    }
  }
  s.version++;
  s.requests = [...s.requests.slice(-199), key];
  return s;
}
