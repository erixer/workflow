import { useState } from "react";
import { Trash2, Plus, X, Paperclip } from "lucide-react";
import { type Task, type Message, priorities, type Fields } from "@/lib/domain";
import { blank } from "@/lib/demo";
import { download } from "@/lib/store";
import { Modal, type Shared } from "./common";
export type Draft = { id?: string; column: string; source?: Message };
export function Editor({
  ctx,
  draft,
  close,
  notify,
  note,
}: {
  ctx: Shared;
  draft: Draft;
  close: () => void;
  notify: (v: string) => void;
  note: string;
}) {
  const { s, p, user, send } = ctx,
    t = p.tasks.find((t) => t.id === draft.id);
  const [fields, set] = useState<Fields>(
    t || {
      ...blank,
      title: draft.source?.text.slice(0, 120) || "",
      description: draft.source?.text || "",
    },
  );
  const [col, column] = useState(draft.column),
    [check, setCheck] = useState(""),
    [comment, setComment] = useState("");
  const patch = (f: Partial<Fields>) => set({ ...fields, ...f });
  const read = !p.roles[user];
  const source = draft.source || p.messages.find((m) => m.id === t?.source);
  const [revision] = useState(t?.history.at(-1)?.id);
  function addCheck() {
    if (check.trim()) {
      patch({
        checks: [...fields.checks, { text: check.trim(), done: false }],
      });
      setCheck("");
    }
  }
  async function move(t: Task, delta: number) {
    const list = p.tasks.filter((x) => x.column === t.column),
      i = list.indexOf(t);
    if (i + delta < 0 || i + delta >= list.length) return;
    if (
      await send({
        type: "move",
        task: t.id,
        column: t.column,
        before: list[i + (delta < 0 ? -1 : 2)]?.id || null,
      })
    )
      close();
  }
  return (
    <Modal
      title={
        draft.id
          ? "Detail tugas"
          : source
            ? "Buat tugas dari chat"
            : "Tugas baru"
      }
      drawer
      close={close}
    >
      {note && <p role="status">{note}</p>}
      {draft.id && !t ? (
        <p>Tugas sudah tidak tersedia.</p>
      ) : (
        <>
          {source && <blockquote>Pesan sumber · {source.text}</blockquote>}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (revision !== t?.history.at(-1)?.id)
                return notify("Tugas berubah. Buka ulang untuk meninjau.");
              if (
                await send({
                  type: "save",
                  fields: {
                    title: fields.title,
                    assignees: fields.assignees,
                    checks: fields.checks,
                    description: fields.description,
                    due: fields.due,
                    label: fields.label,
                    priority: fields.priority,
                  },
                  column: col,
                  task: t?.id,
                  source: draft.source?.id,
                })
              )
                close();
            }}
          >
            <fieldset disabled={read}>
              <label>
                Judul
                <input
                  required
                  autoFocus
                  maxLength={120}
                  value={fields.title}
                  onChange={(e) => patch({ title: e.target.value })}
                />
              </label>
              <label>
                Deskripsi
                <textarea
                  rows={3}
                  value={fields.description}
                  onChange={(e) => patch({ description: e.target.value })}
                />
              </label>
              <div className="pair">
                <label>
                  Status
                  <select value={col} onChange={(e) => column(e.target.value)}>
                    {p.columns.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Prioritas
                  <select
                    value={fields.priority}
                    onChange={(e) =>
                      patch({ priority: e.target.value as Fields["priority"] })
                    }
                  >
                    {priorities.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Tenggat
                  <input
                    type="date"
                    value={fields.due}
                    onChange={(e) => patch({ due: e.target.value })}
                  />
                </label>
                <label>
                  Label
                  <input
                    maxLength={30}
                    value={fields.label}
                    onChange={(e) => patch({ label: e.target.value })}
                  />
                </label>
              </div>
              {!read && (
                <>
                  <strong>Penanggung jawab</strong>
                  <div className="row wrap">
                    {Object.keys(p.roles).map((id) => (
                      <label key={id} className="check">
                        <input
                          type="checkbox"
                          checked={fields.assignees.includes(id)}
                          onChange={(e) =>
                            patch({
                              assignees: e.target.checked
                                ? [...fields.assignees, id]
                                : fields.assignees.filter((i) => i !== id),
                            })
                          }
                        />
                        {s.members[id]?.name}
                      </label>
                    ))}
                  </div>
                </>
              )}
              <strong>Checklist</strong>
              {fields.checks.map((c, i) => (
                <div className="row between" key={i}>
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={c.done}
                      onChange={() =>
                        patch({
                          checks: fields.checks.map((x, j) =>
                            i === j ? { ...x, done: !x.done } : x,
                          ),
                        })
                      }
                    />
                    {c.text}
                  </label>
                  {!read && (
                    <button
                      type="button"
                      onClick={() =>
                        patch({
                          checks: fields.checks.filter((_, j) => i !== j),
                        })
                      }
                    >
                      <X />
                    </button>
                  )}
                </div>
              ))}
              {!read && (
                <>
                  <div className="row">
                    <input
                      placeholder="Tambah checklist"
                      value={check}
                      maxLength={120}
                      onChange={(e) => setCheck(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addCheck();
                        }
                      }}
                    />
                    <button type="button" onClick={addCheck}>
                      <Plus />
                    </button>
                  </div>
                  <button className="primary" disabled={!fields.title.trim()}>
                    Simpan tugas
                  </button>
                </>
              )}
            </fieldset>
          </form>
          {t && !read && (
            <>
              <div className="row wrap">
                <button onClick={() => move(t, -1)}>↑ Naik</button>
                <button onClick={() => move(t, 1)}>↓ Turun</button>
                <button
                  className="red"
                  onClick={async () => {
                    if (
                      confirm("Hapus tugas ini beserta lampirannya?") &&
                      (await send({ type: "delete", task: t.id }))
                    )
                      close();
                  }}
                >
                  <Trash2 />
                  Hapus
                </button>
              </div>
              <h3>Lampiran</h3>
              {t.files.map((f) => (
                <button
                  key={f.id}
                  onClick={() =>
                    download(s.id, f).catch(() => notify("Unduhan gagal"))
                  }
                >
                  <Paperclip />
                  {f.name}
                </button>
              ))}
              <input
                type="file"
                accept="image/jpeg,image/png,application/pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file)
                    void send(
                      { type: "file", task: t.id, filename: file.name },
                      file,
                    );
                  e.target.value = "";
                }}
              />
              <h3>Komentar</h3>
              {t.comments.map((m) => (
                <p key={m.id}>
                  <b>{s.members[m.author]?.name}</b> {m.text}
                </p>
              ))}
              <form
                className="row"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (
                    await send({ type: "message", text: comment, task: t.id })
                  )
                    setComment("");
                }}
              >
                <input
                  placeholder="Tulis komentar"
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
                <button>Kirim</button>
              </form>
              {p.roles[user] === "manager" &&
                Object.values(s.members)
                  .filter((m) => m.role === "guest")
                  .map((m) => (
                    <button
                      key={m.id}
                      onClick={() =>
                        send({ type: "share", task: t.id, user: m.id })
                      }
                    >
                      {p.shares[m.id]?.includes(t.id) ? "Cabut" : "Bagikan ke"}{" "}
                      guest {m.name}
                    </button>
                  ))}
              <h3>Riwayat</h3>
              {t.history
                .slice()
                .reverse()
                .map((m) => (
                  <p key={m.id}>
                    {s.members[m.author]?.name} · {m.text} ·{" "}
                    {new Date(m.time).toLocaleString("id-ID")}
                  </p>
                ))}
            </>
          )}
        </>
      )}
    </Modal>
  );
}
