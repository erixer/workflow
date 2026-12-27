import { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  SendHorizontal,
  ChevronLeft,
  ChevronRight,
  SquarePlus,
  Trash2,
} from "lucide-react";
import {
  type Message,
  type Task,
  type Space,
  type Project,
  type Action,
  today,
  done,
  late,
  canManage,
} from "@/lib/domain";
import { Avatars, type Shared, type Send, dateLabel } from "./common";
export function Chat({
  ctx,
  convert,
}: {
  ctx: Shared;
  convert: (m: Message) => void;
}) {
  const { p, s, user, open, send } = ctx;
  const [text, write] = useState(""),
    [limit, more] = useState(30);
  const bottom = useRef<HTMLDivElement>(null);
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [p.messages.length]);
  return (
    <section className="chat panel">
      <div className="feed">
        {p.messages.length > limit && (
          <button onClick={() => more(limit + 30)}>Pesan sebelumnya</button>
        )}
        {!p.messages.length && <p>Mulai percakapan proyek ini.</p>}
        {p.messages.slice(-limit).map((m) => {
          const t = p.tasks.find((t) => t.source === m.id);
          return (
            <div className="row post" key={m.id}>
              <Avatars s={s} ids={[m.author]} />
              <div>
                <b>{s.members[m.author]?.name || "Mantan anggota"}</b>{" "}
                <small>{new Date(m.time).toLocaleString("id-ID")}</small>
                <p>{m.text}</p>
                {p.roles[user] && (
                  <button onClick={() => (t ? open(t) : convert(m))}>
                    <SquarePlus />
                    {t ? "Buka tugas" : "Buat tugas"}
                  </button>
                )}
              </div>
            </div>
          );
        })}
        <div ref={bottom} />
      </div>
      <form
        className="row"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await send({ type: "message", text })) write("");
        }}
      >
        <input
          placeholder="Tulis pesan proyek…"
          value={text}
          maxLength={3000}
          onChange={(e) => write(e.target.value)}
        />
        <button disabled={!text.trim()} className="primary">
          <SendHorizontal />
          Kirim
        </button>
      </form>
    </section>
  );
}
export function Calendar({
  tasks,
  open,
}: {
  tasks: Task[];
  open: (t: Task) => void;
}) {
  const [month, set] = useState(() =>
    new Date(today() + "T12:00:00").setDate(1),
  );
  const date = new Date(month);
  const shift = (by: number) =>
    set(new Date(date.getFullYear(), date.getMonth() + by, 1, 12).getTime());
  return (
    <section className="panel">
      <div className="row">
        <button onClick={() => shift(-1)}>
          <ChevronLeft />
        </button>
        <h2>
          {date.toLocaleString("id-ID", { month: "long", year: "numeric" })}
        </h2>
        <button onClick={() => shift(1)}>
          <ChevronRight />
        </button>
      </div>
      <div className="calendar">
        {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((n) => (
          <b key={n}>{n}</b>
        ))}
        {Array.from({ length: 42 }, (_, i) => {
          const d = new Date(
            date.getFullYear(),
            date.getMonth(),
            1 + i - ((date.getDay() + 6) % 7),
            12,
          );
          const key = [
            d.getFullYear(),
            String(d.getMonth() + 1).padStart(2, "0"),
            String(d.getDate()).padStart(2, "0"),
          ].join("-");
          return (
            <div
              className={
                d.getMonth() !== date.getMonth()
                  ? "muted"
                  : today() === key
                    ? "selected"
                    : ""
              }
              key={i}
            >
              {d.getDate()}
              {tasks
                .filter((t) => t.due === key)
                .map((t) => (
                  <button key={t.id} onClick={() => open(t)}>
                    {t.title}
                  </button>
                ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}
export function List({ ctx, items }: { ctx: Shared; items: Task[] }) {
  return (
    <section className="panel">
      {!items.length && <p>Tidak ada tugas yang sesuai.</p>}
      {items.map((t) => (
        <button className="line" key={t.id} onClick={() => ctx.open(t)}>
          <b>{t.title}</b>
          <span>{ctx.p.columns.find((c) => c.id === t.column)?.name}</span>
          <span className={t.priority}>{t.priority}</span>
          <span>{dateLabel(t.due)}</span>
          <Avatars s={ctx.s} ids={t.assignees} />
        </button>
      ))}
    </section>
  );
}
export function Dashboard({ ctx, items }: { ctx: Shared; items: Task[] }) {
  const key = "layout-" + ctx.user + ctx.s.id;
  const [order, set] = useState<number[]>(() =>
    JSON.parse(localStorage.getItem(key) || "[0,1,2,3]"),
  );
  const [focus, select] = useState(0);
  const { p, s } = ctx;
  const groups = [
    items,
    items.filter((t) => !done(p, t)),
    items.filter((t) => done(p, t)),
    items.filter((t) => late(p, t, today())),
  ];
  const titles = ["Semua tugas", "Belum selesai", "Selesai", "Terlambat"];
  function swap(a: number, b: number) {
    const next = order.slice();
    next.splice(b, 0, ...next.splice(a, 1));
    localStorage.setItem(key, JSON.stringify(next));
    set(next);
  }
  return (
    <>
      <div className="stats">
        {order.map((v, i) => (
          <div
            key={v}
            draggable
            onDragStart={(e) => e.dataTransfer.setData("text/plain", String(i))}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const a = Number(e.dataTransfer.getData("text/plain"));
              if (Number.isInteger(a) && a >= 0 && a < 4) swap(a, i);
            }}
            className={"panel " + (focus === v ? "selected" : "")}
          >
            <button onClick={() => select(v)}>
              {titles[v]}
              <h2>{groups[v].length}</h2>
            </button>
            <div className="row">
              <button disabled={!i} onClick={() => swap(i, i - 1)}>
                <ArrowLeft />
              </button>
              <button disabled={i === 3} onClick={() => swap(i, i + 1)}>
                <ArrowRight />
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="panel">
        <h3>
          {items.length
            ? Math.round((groups[2].length / items.length) * 100) + "% selesai"
            : "Belum ada tugas"}
        </h3>
        <div className="progress">
          <i
            style={{
              width: (groups[2].length * 100) / (items.length || 1) + "%",
            }}
          />
        </div>
        <div className="row wrap">
          {Object.keys(p.roles).map((id) => (
            <span key={id}>
              {s.members[id]?.name} ·{" "}
              {groups[1].filter((t) => t.assignees.includes(id)).length} aktif
            </span>
          ))}
        </div>
      </div>
      <h3>{titles[focus]}</h3>
      <List ctx={ctx} items={groups[focus]} />
    </>
  );
}
export function Members({
  s,
  p,
  user,
  send,
  invite,
  onProfile,
}: {
  s: Space;
  p?: Project;
  user: string;
  send: Send;
  invite: string;
  onProfile?: (userId: string) => void;
}) {
  const [email, set] = useState(""),
    [guest, asGuest] = useState(false);
  return (
    <section className="panel">
      <h2>Anggota workspace</h2>
      {canManage(s, user) && (
        <>
          <p>
            Undangan berlaku 24 jam. Bagikan kode secara pribadi, lalu berikan
            akses proyek setelah pengguna bergabung.
          </p>
          <form
            className="row wrap"
            onSubmit={async (e) => {
              e.preventDefault();
              if (await send({ type: "invite", email, guest })) set("");
            }}
          >
            <input
              type="email"
              placeholder="Email anggota"
              required
              value={email}
              onChange={(e) => set(e.target.value)}
            />
            <label className="check">
              <input
                type="checkbox"
                checked={guest}
                onChange={(e) => asGuest(e.target.checked)}
              />
              Guest
            </label>
            <button className="primary">Buat undangan</button>
          </form>
          {invite && (
            <label>
              Kode undangan
              <input
                readOnly
                value={invite}
                onClick={(e) => e.currentTarget.select()}
              />
            </label>
          )}
        </>
      )}
      {p && <h3>Akses proyek · {p.name}</h3>}
      {Object.values(s.members).map((m) => (
        <div className="row wrap member" key={m.id}>
          <button
            type="button"
            className="member-name-btn"
            aria-label={"Detail profil " + m.name}
            onClick={() => onProfile?.(m.id)}
          >
            <Avatars s={s} ids={[m.id]} />
            <b>{m.name}</b>
          </button>
          <small>{m.role}</small>
          {p?.roles[user] === "manager" && m.role !== "guest" ? (
            <select
              aria-label={"Peran " + m.name}
              value={p.roles[m.id] || "none"}
              onChange={(e) =>
                send({
                  type: "access",
                  user: m.id,
                  role: e.target.value as Extract<
                    Action,
                    { type: "access" }
                  >["role"],
                })
              }
            >
              <option value="none">Tanpa akses</option>
              <option value="member">Member</option>
              <option value="manager">Manager</option>
            </select>
          ) : (
            <span>{p?.roles[m.id]}</span>
          )}
          {user === s.owner && m.id !== user && m.role !== "guest" && (
            <button onClick={() => send({ type: "admin", user: m.id })}>
              {m.role === "admin" ? "Cabut admin" : "Jadikan admin"}
            </button>
          )}
          {canManage(s, user) && m.id !== user && m.id !== s.owner && (
            <button
              aria-label="Keluarkan"
              onClick={() => {
                if (confirm("Keluarkan " + m.name + " dari workspace?"))
                  void send({ type: "remove", user: m.id });
              }}
            >
              <Trash2 />
            </button>
          )}
        </div>
      ))}
    </section>
  );
}
