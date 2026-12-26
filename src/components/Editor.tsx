import { useEffect, useState } from "react";
import {
  Trash2,
  Plus,
  X,
  Paperclip,
  FileText,
  Download,
  Eye,
  Upload,
  CheckSquare,
  MessageSquare,
  History,
  AlignLeft,
  AlertTriangle,
} from "lucide-react";
import {
  type Attachment,
  type Task,
  type Message,
  type Space,
  priorities,
  type Fields,
} from "@/lib/domain";
import {
  checklistProgress,
  classifyAttachment,
  validateAttachmentFile,
} from "@/lib/attachments";
import { createNotice, type Notice } from "@/lib/feedback";
import { blank } from "@/lib/demo";
import { download, resolveAttachmentUrl } from "@/lib/store";
import { AlertBar, Avatars, Modal, type Shared } from "./common";

export type Draft = { id?: string; column: string; source?: Message };

function MemberPicker({
  label,
  placeholder,
  removePrefix,
  selected,
  memberIds,
  space,
  onChange,
}: {
  label: string;
  placeholder: string;
  removePrefix: string;
  selected: string[];
  memberIds: string[];
  space: Space;
  onChange: (next: string[]) => void;
}) {
  const available = memberIds.filter((id) => !selected.includes(id));
  return (
    <div className="side-group">
      <label>
        {label}
        <select
          aria-label={label}
          value=""
          disabled={!available.length}
          onChange={(e) => {
            const id = e.target.value;
            if (id && !selected.includes(id)) onChange([...selected, id]);
          }}
        >
          <option value="">
            {available.length ? placeholder : "Semua anggota sudah dipilih"}
          </option>
          {available.map((id) => (
            <option key={id} value={id}>
              {space.members[id]?.name || "Anggota"}
            </option>
          ))}
        </select>
      </label>
      {!!selected.length && (
        <div className="member-chips">
          {selected.map((id) => {
            const name = space.members[id]?.name || "Anggota";
            return (
              <span key={id} className="member-chip">
                <Avatars s={space} ids={[id]} />
                <span>{name}</span>
                <button
                  type="button"
                  aria-label={removePrefix + " " + name}
                  onClick={() => onChange(selected.filter((x) => x !== id))}
                >
                  <X />
                </button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}

function AttachmentCard({
  workspaceId,
  file,
  onPreview,
  onDownload,
}: {
  workspaceId: string;
  file: Attachment;
  onPreview: (file: Attachment, url: string) => void;
  onDownload: (file: Attachment) => void;
}) {
  const info = classifyAttachment(file.name, file.path);
  const [thumb, setThumb] = useState<string>(
    file.path.startsWith("data:") ? file.path : "",
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (info.kind !== "image" || thumb) return;
    let active = true;
    void resolveAttachmentUrl(workspaceId, file, true)
      .then((url) => {
        if (active) setThumb(url);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [workspaceId, file, info.kind, thumb]);

  async function handlePreview() {
    if (thumb) {
      onPreview(file, thumb);
      return;
    }
    setLoading(true);
    try {
      const url = await resolveAttachmentUrl(workspaceId, file, true);
      if (info.kind === "image") setThumb(url);
      onPreview(file, url);
    } catch {
      onDownload(file);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="attach-item">
      <button
        type="button"
        className="attach-thumb"
        aria-label={"Pratinjau " + file.name}
        onClick={() => void handlePreview()}
      >
        {info.kind === "image" && thumb ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumb} alt={file.name} />
        ) : (
          <span className="attach-badge">
            <FileText />
            {info.ext}
          </span>
        )}
      </button>
      <div className="attach-body">
        <b>{file.name}</b>
        <small>{info.label}</small>
        <div className="row attach-actions">
          <button
            type="button"
            disabled={loading}
            onClick={() => void handlePreview()}
          >
            <Eye />
            {loading ? "Memuat…" : "Lihat"}
          </button>
          <button type="button" onClick={() => onDownload(file)}>
            <Download />
            Unduh
          </button>
        </div>
      </div>
    </div>
  );
}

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
  notify: (v: Notice | null) => void;
  note: Notice | null;
}) {
  const { s, p, user, send } = ctx,
    t = p.tasks.find((t) => t.id === draft.id);
  const [fields, set] = useState<Fields>(
    t
      ? { ...t, supporters: t.supporters || [] }
      : {
          ...blank,
          title: draft.source?.text.slice(0, 120) || "",
          description: draft.source?.text || "",
        },
  );
  const [col, column] = useState(draft.column),
    [check, setCheck] = useState(""),
    [comment, setComment] = useState(""),
    [dragFile, setDragFile] = useState(false),
    [confirmDelete, setConfirmDelete] = useState(false),
    [deleting, setDeleting] = useState(false),
    [preview, setPreview] = useState<{ file: Attachment; url: string } | null>(
      null,
    );
  const patch = (f: Partial<Fields>) => set({ ...fields, ...f });
  const read = !p.roles[user];
  const source = draft.source || p.messages.find((m) => m.id === t?.source);
  const [revision] = useState(t?.history.at(-1)?.id);
  const colName = p.columns.find((c) => c.id === col)?.name;
  const progress = checklistProgress(fields.checks);

  function addCheck() {
    if (check.trim()) {
      patch({
        checks: [...fields.checks, { text: check.trim(), done: false }],
      });
      setCheck("");
    }
  }

  function uploadFile(file: File) {
    if (!t) return;
    const valid = validateAttachmentFile(file);
    if (!valid.ok) {
      notify(createNotice("error", valid.error));
      return;
    }
    void send({ type: "file", task: t.id, filename: file.name }, file);
  }

  async function move(task: Task, delta: number) {
    const list = p.tasks.filter((x) => x.column === task.column),
      i = list.indexOf(task);
    if (i + delta < 0 || i + delta >= list.length) return;
    if (
      await send({
        type: "move",
        task: task.id,
        column: task.column,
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
      size="trello"
      close={close}
    >
      {t?.cover && (
        <div className={"art trello-cover " + t.cover} aria-hidden="true">
          <i />
          <b />
          <em />
        </div>
      )}
      {colName && (
        <p className="trello-sub">
          di daftar <b>{colName}</b>
        </p>
      )}
      {draft.id && !t ? (
        <p>Tugas sudah tidak tersedia.</p>
      ) : (
        <div className="trello-grid">
          <div className="trello-main">
            {source && <blockquote>Pesan sumber · {source.text}</blockquote>}
            <form
              id="task-editor-form"
              onSubmit={async (e) => {
                e.preventDefault();
                if (revision !== t?.history.at(-1)?.id)
                  return notify(
                    createNotice(
                      "error",
                      "Tugas berubah. Buka ulang untuk meninjau.",
                    ),
                  );
                if (
                  await send({
                    type: "save",
                    fields: {
                      title: fields.title,
                      assignees: fields.assignees,
                      supporters: fields.supporters || [],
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
                <div className="trello-section">
                  <div className="row section-head">
                    <AlignLeft />
                    <h3>Deskripsi</h3>
                  </div>
                  <label>
                    <span className="sr-only">Deskripsi</span>
                    <textarea
                      rows={4}
                      placeholder="Tambahkan detail tugas, catatan rapat, atau kriteria selesai…"
                      value={fields.description}
                      onChange={(e) => patch({ description: e.target.value })}
                    />
                  </label>
                </div>
                <div className="trello-section">
                  <div className="row between section-head">
                    <div className="row">
                      <CheckSquare />
                      <h3>Checklist</h3>
                    </div>
                    {!!progress.total && (
                      <small>
                        {progress.done}/{progress.total} ({progress.percent}%)
                      </small>
                    )}
                  </div>
                  {!!progress.total && (
                    <div className="progress">
                      <i style={{ width: progress.percent + "%" }} />
                    </div>
                  )}
                  {fields.checks.map((c, i) => (
                    <div className="row between check-row" key={i}>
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
                        <span className={c.done ? "checked-text" : ""}>
                          {c.text}
                        </span>
                      </label>
                      {!read && (
                        <button
                          type="button"
                          aria-label={"Hapus checklist " + c.text}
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
                      <button
                        type="button"
                        aria-label="Tambah item checklist"
                        onClick={addCheck}
                      >
                        <Plus />
                      </button>
                    </div>
                  )}
                </div>
              </fieldset>
            </form>

            {t && !read && (
              <>
                <div className="trello-section">
                  <div className="row between section-head">
                    <div className="row">
                      <Paperclip />
                      <h3>Lampiran</h3>
                    </div>
                    <small>{t.files.length} file</small>
                  </div>
                  {!!t.files.length && (
                    <div className="attach-list">
                      {t.files.map((f) => (
                        <AttachmentCard
                          key={f.id}
                          workspaceId={s.id}
                          file={f}
                          onPreview={(file, url) => setPreview({ file, url })}
                          onDownload={(file) =>
                            void download(s.id, file).catch(() =>
                              notify(createNotice("error", "Unduhan gagal")),
                            )
                          }
                        />
                      ))}
                    </div>
                  )}
                  <label
                    className={"dropzone" + (dragFile ? " active" : "")}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragFile(true);
                    }}
                    onDragLeave={() => setDragFile(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragFile(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) uploadFile(file);
                    }}
                  >
                    <Upload />
                    <span>
                      Seret gambar atau dokumen PDF ke sini, atau{" "}
                      <b>pilih file</b>
                    </span>
                    <small>PNG, JPEG, PDF · Maksimum 2 MB</small>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,application/pdf"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) uploadFile(file);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>

                <div className="trello-section">
                  <div className="row section-head">
                    <MessageSquare />
                    <h3>Komentar</h3>
                  </div>
                  <form
                    className="row"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (
                        await send({
                          type: "message",
                          text: comment,
                          task: t.id,
                        })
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
                    <button className="bordered">Kirim</button>
                  </form>
                  <div className="activity-list">
                    {t.comments.map((m) => (
                      <div className="row activity-item" key={m.id}>
                        <Avatars s={s} ids={[m.author]} />
                        <div>
                          <b>{s.members[m.author]?.name || "Mantan anggota"}</b>{" "}
                          <small>
                            {new Date(m.time).toLocaleString("id-ID")}
                          </small>
                          <p>{m.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="trello-section">
                  <div className="row section-head">
                    <History />
                    <h3>Riwayat</h3>
                  </div>
                  <div className="history-list">
                    {t.history
                      .slice()
                      .reverse()
                      .map((m) => (
                        <p key={m.id}>
                          <b>{s.members[m.author]?.name}</b> · {m.text} ·{" "}
                          <small>
                            {new Date(m.time).toLocaleString("id-ID")}
                          </small>
                        </p>
                      ))}
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="trello-side">
            <fieldset disabled={read} form="task-editor-form">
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
                  placeholder="Contoh: Desain, API"
                  value={fields.label}
                  onChange={(e) => patch({ label: e.target.value })}
                />
              </label>
              {!read && (
                <>
                  <MemberPicker
                    label="Penanggung jawab"
                    placeholder="Pilih penanggung jawab…"
                    removePrefix="Hapus penanggung jawab"
                    selected={fields.assignees}
                    memberIds={Object.keys(p.roles)}
                    space={s}
                    onChange={(assignees) => patch({ assignees })}
                  />
                  <MemberPicker
                    label="Support"
                    placeholder="Pilih anggota support…"
                    removePrefix="Hapus support"
                    selected={fields.supporters || []}
                    memberIds={Object.keys(p.roles)}
                    space={s}
                    onChange={(supporters) => patch({ supporters })}
                  />
                </>
              )}
              {!read && (
                <button
                  type="submit"
                  form="task-editor-form"
                  className="primary side-full"
                  disabled={!fields.title.trim()}
                >
                  Simpan tugas
                </button>
              )}
            </fieldset>

            {t && !read && (
              <div className="side-actions">
                <strong>Aksi kartu</strong>
                <div className="row">
                  <button
                    type="button"
                    className="bordered side-full"
                    onClick={() => void move(t, -1)}
                  >
                    ↑ Naik
                  </button>
                  <button
                    type="button"
                    className="bordered side-full"
                    onClick={() => void move(t, 1)}
                  >
                    ↓ Turun
                  </button>
                </div>
                {p.roles[user] === "manager" &&
                  Object.values(s.members)
                    .filter((m) => m.role === "guest")
                    .map((m) => (
                      <button
                        type="button"
                        className="bordered side-full"
                        key={m.id}
                        onClick={() =>
                          void send({ type: "share", task: t.id, user: m.id })
                        }
                      >
                        {p.shares[m.id]?.includes(t.id)
                          ? "Cabut"
                          : "Bagikan ke"}{" "}
                        guest {m.name}
                      </button>
                    ))}
                <button
                  type="button"
                  className="bordered red side-full"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 />
                  Hapus
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      <div className="modal-alert-dock">
        <AlertBar notice={note} onClose={() => notify(null)} />
      </div>
      {preview && (
        <Modal
          title={preview.file.name}
          size="preview"
          close={() => setPreview(null)}
        >
          <div className="preview-stage">
            {classifyAttachment(preview.file.name, preview.file.path).kind ===
            "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={preview.url}
                alt={preview.file.name}
                className="preview-stage-img"
              />
            ) : (
              <iframe
                src={preview.url}
                title={preview.file.name}
                className="preview-stage-pdf"
              />
            )}
            <div className="row between preview-footer">
              <small>
                {classifyAttachment(preview.file.name, preview.file.path).label}
              </small>
              <div className="row">
                <button
                  type="button"
                  className="bordered"
                  onClick={() =>
                    void download(s.id, preview.file).catch(() =>
                      notify(createNotice("error", "Unduhan gagal")),
                    )
                  }
                >
                  <Download />
                  Unduh
                </button>
                <button
                  type="button"
                  className="primary"
                  aria-label="Tutup pratinjau"
                  onClick={() => setPreview(null)}
                >
                  Tutup pratinjau
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}
      {confirmDelete && t && (
        <Modal
          title="Konfirmasi hapus tugas"
          size="confirm"
          close={() => !deleting && setConfirmDelete(false)}
        >
          <div className="confirm-box">
            <div className="row confirm-lead">
              <AlertTriangle className="red" />
              <p>
                Hapus tugas <b>{t.title}</b> beserta seluruh lampirannya?
                Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>
            <div className="row confirm-actions">
              <button
                type="button"
                className="bordered"
                disabled={deleting}
                onClick={() => setConfirmDelete(false)}
              >
                Batal
              </button>
              <button
                type="button"
                className="danger"
                disabled={deleting}
                onClick={async () => {
                  setDeleting(true);
                  const ok = await send({ type: "delete", task: t.id });
                  setDeleting(false);
                  setConfirmDelete(false);
                  if (ok) close();
                }}
              >
                <Trash2 />
                {deleting ? "Menghapus…" : "Ya, hapus"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </Modal>
  );
}
