import { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  SendHorizontal,
  ChevronLeft,
  ChevronRight,
  SquarePlus,
  Trash2,
  CheckCircle2,
  Clock,
  FileText,
  Download,
  Flag,
  FolderKanban,
  Layers,
  ListChecks,
  MessageSquare,
  Pencil,
  UserRound,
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
import {
  buildProjectSummary,
  buildTaskKeyMap,
  relativeTimeLabel,
} from "@/lib/jira-summary";
import { classifyAttachment } from "@/lib/attachments";
import { download } from "@/lib/store";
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
  const keys = buildTaskKeyMap(ctx.p);
  return (
    <section className="panel">
      {!items.length && <p>Tidak ada tugas yang sesuai.</p>}
      {items.map((t) => (
        <button className="line" key={t.id} onClick={() => ctx.open(t)}>
          <span className="row list-title">
            <small className="issue-key">{keys.get(t.id)}</small>
            <b>{t.title}</b>
          </span>
          <span>{ctx.p.columns.find((c) => c.id === t.column)?.name}</span>
          <span className={t.priority}>{t.priority}</span>
          <span>{dateLabel(t.due)}</span>
          <Avatars s={ctx.s} ids={t.assignees} />
        </button>
      ))}
    </section>
  );
}
export function AttachmentsView({
  ctx,
  items,
  onError,
}: {
  ctx: Shared;
  items: Task[];
  onError?: (msg: string) => void;
}) {
  const summary = buildProjectSummary(ctx.s, ctx.p, items);
  return (
    <section className="panel jira-card">
      <div className="row between">
        <div>
          <h2>Lampiran proyek</h2>
          <small>
            Seluruh gambar dan dokumen PDF yang dilampirkan pada tugas di{" "}
            {ctx.p.name}.
          </small>
        </div>
        <small>{summary.attachments.length} file</small>
      </div>
      {!summary.attachments.length ? (
        <p className="jira-empty">
          Belum ada lampiran. Buka kartu tugas untuk mengunggah gambar atau PDF.
        </p>
      ) : (
        <div className="jira-attach-grid">
          {summary.attachments.map(({ file, taskId, taskKey, taskTitle }) => {
            const info = classifyAttachment(file.name, file.path);
            const task = ctx.p.tasks.find((t) => t.id === taskId);
            return (
              <div key={file.id} className="jira-attach-card">
                <div className="row between">
                  <span className="attach-badge inline-badge">
                    <FileText />
                    {info.ext}
                  </span>
                  {task && (
                    <button
                      type="button"
                      className="issue-key-btn"
                      onClick={() => ctx.open(task)}
                    >
                      {taskKey}
                    </button>
                  )}
                </div>
                <b className="jira-attach-name" title={file.name}>
                  {file.name}
                </b>
                <small className="jira-attach-task">{taskTitle}</small>
                <div className="row between">
                  <small>{info.label}</small>
                  <button
                    type="button"
                    className="bordered"
                    onClick={() =>
                      void download(ctx.s.id, file).catch(() =>
                        onError?.("Unduhan gagal"),
                      )
                    }
                  >
                    <Download />
                    Unduh
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
function readWidgetOrder(key: string): number[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[0,1,2,3]");
    if (
      Array.isArray(parsed) &&
      parsed.length === 4 &&
      parsed.every((n) => Number.isInteger(n) && n >= 0 && n < 4)
    )
      return parsed;
  } catch {
    // Abaikan nilai localStorage yang rusak
  }
  return [0, 1, 2, 3];
}
export function Dashboard({
  ctx,
  items,
  onSelectProject,
  onViewList,
  onFilterMember,
}: {
  ctx: Shared;
  items: Task[];
  onSelectProject?: (projectId: string) => void;
  onViewList?: () => void;
  onFilterMember?: (memberId: string) => void;
}) {
  const key = "layout-" + ctx.user + ctx.s.id;
  const [order, set] = useState<number[]>(() => readWidgetOrder(key));
  const [focus, select] = useState(0);
  const { p, s } = ctx;
  const summary = buildProjectSummary(s, p, items);
  const groups = [
    items,
    items.filter((t) => done(p, t)),
    items.filter((t) => !done(p, t)),
    items.filter((t) => late(p, t, today())),
  ];
  const cards = [
    {
      title: "Semua tugas",
      sub: `${summary.createdLast7d} dibuat 7 hari terakhir`,
      value: groups[0].length,
      icon: Layers,
      tone: "kpi-purple",
    },
    {
      title: "Selesai",
      sub: `${summary.completedLast7d} selesai 7 hari terakhir`,
      value: groups[1].length,
      icon: CheckCircle2,
      tone: "kpi-green",
    },
    {
      title: "Belum selesai",
      sub: `${summary.updatedLast7d} diperbarui 7 hari terakhir`,
      value: groups[2].length,
      icon: Pencil,
      tone: "kpi-blue",
    },
    {
      title: "Terlambat",
      sub: `${summary.dueSoonOrLate} tenggat ≤7 hari / lewat`,
      value: groups[3].length,
      icon: Clock,
      tone: "kpi-orange",
    },
  ];
  const relatedProjects = s.projects.filter((other) => other.id !== p.id);

  function swap(a: number, b: number) {
    const next = order.slice();
    next.splice(b, 0, ...next.splice(a, 1));
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Abaikan kegagalan penyimpanan browser
    }
    set(next);
  }

  // Hitung segmen donut SVG untuk Status overview
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const donutSegments = summary.statuses.reduce<
    Array<(typeof summary.statuses)[number] & { len: number; offset: number }>
  >((acc, st) => {
    const prevLen = acc.reduce((sum, item) => sum + item.len, 0);
    const len = summary.totalTasks
      ? (st.count / summary.totalTasks) * circumference
      : 0;
    acc.push({ ...st, len, offset: -prevLen });
    return acc;
  }, []);

  return (
    <div className="jira-summary">
      <div className="stats jira-kpi-grid">
        {order.map((v, i) => {
          const card = cards[v];
          const Icon = card.icon;
          return (
            <div
              key={v}
              draggable
              onDragStart={(e) =>
                e.dataTransfer.setData("text/plain", String(i))
              }
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const a = Number(e.dataTransfer.getData("text/plain"));
                if (Number.isInteger(a) && a >= 0 && a < 4) swap(a, i);
              }}
              className={"panel jira-kpi " + (focus === v ? "selected" : "")}
            >
              <button
                type="button"
                className="jira-kpi-btn"
                onClick={() => select(v)}
              >
                <span className={"kpi-icon " + card.tone}>
                  <Icon />
                </span>
                <div className="kpi-copy">
                  <div className="row kpi-top">
                    <h2>{card.value}</h2>
                    <b>{card.title}</b>
                  </div>
                  <small>{card.sub}</small>
                </div>
              </button>
              <div className="row kpi-arrows">
                <button
                  type="button"
                  aria-label={"Geser kiri " + card.title}
                  disabled={!i}
                  onClick={() => swap(i, i - 1)}
                >
                  <ArrowLeft />
                </button>
                <button
                  type="button"
                  aria-label={"Geser kanan " + card.title}
                  disabled={i === 3}
                  onClick={() => swap(i, i + 1)}
                >
                  <ArrowRight />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="jira-grid-2">
        <section className="panel jira-card">
          <div className="row between">
            <div>
              <h3>Ringkasan status</h3>
              <small>
                Gambaran distribusi status tugas proyek.{" "}
                {onViewList && (
                  <button
                    type="button"
                    className="jira-link"
                    onClick={onViewList}
                  >
                    Lihat semua tugas
                  </button>
                )}
              </small>
            </div>
            <small className="jira-pct">
              {items.length ? `${summary.completionPercent}% selesai` : "Belum ada tugas"}
            </small>
          </div>
          <div className="donut-wrap">
            <svg
              width={184}
              height={184}
              viewBox="0 0 150 150"
              className="donut-svg"
              role="img"
              aria-label={`Distribusi status ${summary.totalTasks} tugas`}
            >
              <circle
                cx="75"
                cy="75"
                r={radius}
                fill="none"
                stroke="var(--line)"
                strokeWidth="20"
              />
              {donutSegments.map((seg) =>
                seg.len > 0 ? (
                  <circle
                    key={seg.id}
                    cx="75"
                    cy="75"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="20"
                    strokeDasharray={`${Math.max(0, seg.len - 2)} ${circumference}`}
                    strokeDashoffset={seg.offset}
                    transform="rotate(-90 75 75)"
                  />
                ) : null,
              )}
              <text
                x="75"
                y="71"
                textAnchor="middle"
                className="donut-total"
              >
                {summary.totalTasks}
              </text>
              <text
                x="75"
                y="90"
                textAnchor="middle"
                className="donut-label"
              >
                Total tugas
              </text>
            </svg>
            <div className="donut-legend">
              {summary.statuses.map((st) => (
                <div className="row between legend-row" key={st.id}>
                  <span className="row">
                    <i
                      className="legend-dot"
                      style={{ background: st.color }}
                    />
                    <span>{st.name}</span>
                  </span>
                  <b>
                    {st.count} <small>({st.percent}%)</small>
                  </b>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="panel jira-card">
          <div>
            <h3>Aktivitas terbaru</h3>
            <small>Pembaruan terkini pada seluruh tugas di {p.name}.</small>
          </div>
          {!summary.activities.length ? (
            <p className="jira-empty">Belum ada aktivitas tercatat.</p>
          ) : (
            <div className="jira-feed">
              {summary.activities.map((act) => {
                const targetTask = p.tasks.find((t) => t.id === act.taskId);
                return (
                  <div className="row jira-feed-row" key={act.id}>
                    <Avatars s={s} ids={[act.authorId]} />
                    <div className="jira-feed-copy">
                      <p>
                        <b>{act.authorName}</b> {act.text.toLowerCase()}{" "}
                        {targetTask ? (
                          <button
                            type="button"
                            className="issue-key-btn"
                            onClick={() => ctx.open(targetTask)}
                          >
                            {act.taskKey}: {act.taskTitle}
                          </button>
                        ) : (
                          <span>{act.taskKey}</span>
                        )}{" "}
                        <span
                          className={
                            "status-pill" + (act.statusDone ? " done" : "")
                          }
                        >
                          {act.statusName}
                        </span>
                      </p>
                      <small>{relativeTimeLabel(act.time)}</small>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <div className="jira-grid-2">
        <section className="panel jira-card">
          <div>
            <h3>Distribusi prioritas</h3>
            <small>Gambaran tingkat urgensi tugas aktif dan selesai.</small>
          </div>
          <div className="prio-chart">
            {summary.priorities.map((bucket) => (
              <div className="prio-col" key={bucket.priority}>
                <small className="prio-count">{bucket.count}</small>
                <div className="prio-bar-track">
                  <div
                    className={"prio-bar prio-" + bucket.priority}
                    style={{
                      height: bucket.count
                        ? Math.max(12, bucket.percent) + "%"
                        : "4px",
                    }}
                  />
                </div>
                <span className={"priority " + bucket.priority}>
                  <Flag size={11} fill="currentColor" />
                  {bucket.priority}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="panel jira-card">
          <div>
            <h3>Jenis pekerjaan</h3>
            <small>Perbandingan tugas utama, sub-tugas checklist, dan asal chat.</small>
          </div>
          <div className="work-types">
            <div className="work-type-row">
              <span className="row">
                <CheckCircle2 />
                Tugas ({summary.workTypes.tasks})
              </span>
              <div className="dist-track">
                <i style={{ width: summary.workTypes.taskPercent + "%" }} />
                <span>{summary.workTypes.taskPercent}%</span>
              </div>
            </div>
            <div className="work-type-row">
              <span className="row">
                <ListChecks />
                Sub-tugas ({summary.workTypes.subtasks})
              </span>
              <div className="dist-track">
                <i style={{ width: summary.workTypes.subtaskPercent + "%" }} />
                <span>{summary.workTypes.subtaskPercent}%</span>
              </div>
            </div>
            <div className="work-type-row">
              <span className="row">
                <MessageSquare />
                Dari chat ({summary.workTypes.chatTasks})
              </span>
              <div className="dist-track">
                <i style={{ width: summary.workTypes.chatPercent + "%" }} />
                <span>{summary.workTypes.chatPercent}%</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="jira-grid-2">
        <section className="panel jira-card">
          <div>
            <h3>Beban kerja tim</h3>
            <small>
              Pantau kapasitas tiap anggota. Klik anggota untuk memfilter tugas.
            </small>
          </div>
          <div className="workload-list">
            {summary.workload.map((row) => (
              <button
                type="button"
                key={row.id}
                className="workload-row"
                onClick={() => onFilterMember?.(row.id)}
              >
                <span className="row workload-name">
                  {row.unassigned ? (
                    <span className="unassigned-dot">
                      <UserRound />
                    </span>
                  ) : (
                    <Avatars s={s} ids={[row.id]} />
                  )}
                  <span>{row.name}</span>
                </span>
                <div className="dist-track">
                  <i style={{ width: row.percent + "%" }} />
                  <span>
                    {row.percent}% ({row.count})
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="panel jira-card">
          <div>
            <h3>Proyek terkait</h3>
            <small>
              Berpindah cepat ke proyek lain yang dapat Anda akses di {s.name}.
            </small>
          </div>
          {!relatedProjects.length ? (
            <p className="jira-empty">
              Belum ada proyek lain di workspace ini.
            </p>
          ) : (
            <div className="related-list">
              {relatedProjects.map((other) => (
                <button
                  type="button"
                  key={other.id}
                  className="bordered between"
                  onClick={() => onSelectProject?.(other.id)}
                >
                  <span className="row">
                    <FolderKanban />
                    <b>{other.name}</b>
                  </span>
                  <small>{other.tasks.length} tugas</small>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      <h3>{cards[focus].title}</h3>
      <List ctx={ctx} items={groups[focus]} />
    </div>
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
