import { useState, useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  PanelsTopLeft,
  LayoutDashboard,
  CalendarDays,
  MessageSquare,
  Inbox,
  Users,
  SquareCheckBig,
  Columns3,
  List as ListIcon,
  ChevronsUpDown,
  Plus,
  Search,
  SlidersHorizontal,
  Moon,
  Sun,
  Menu,
  ChevronRight,
  PanelLeft,
  LogOut,
  UserPlus,
  Layers,
  Bell,
  Settings2,
  Paperclip,
  UserRound,
} from "lucide-react";
import {
  createSpace,
  execute,
  load,
  supabase,
  useUI,
  type View,
} from "@/lib/store";
import {
  uuid,
  canManage,
  apply,
  priorities,
  action,
  type Action,
  type Space,
  type Task,
} from "@/lib/domain";
import {
  createNotice,
  errorNoticeFromUnknown,
  successMessageForAction,
  type Notice,
} from "@/lib/feedback";
import { AlertBar, Avatars, Logo, Modal, Splash, type Shared } from "./common";
import { Board } from "./Board";
import { Editor, type Draft } from "./Editor";
import { ProfileModal } from "./ProfileModal";
import {
  AttachmentsView,
  Chat,
  Members,
  Calendar,
  Dashboard,
  List,
} from "./Views";
const tabs = [
  ["Dashboard", LayoutDashboard],
  ["Board", Columns3],
  ["Daftar", ListIcon],
  ["Kalender", CalendarDays],
  ["Chat", MessageSquare],
  ["Lampiran", Paperclip],
] as const;
const nav = [
  ["Dashboard", LayoutDashboard],
  ["Tugas saya", SquareCheckBig],
  ["Inbox", Inbox],
  ["Kalender", CalendarDays],
  ["Chat", MessageSquare],
  ["Anggota", Users],
] as const;
type Popup =
  | "Workspace baru"
  | "Gabung workspace"
  | "Proyek baru"
  | "Kolom baru"
  | "Workspace";
export function Workspace({ user }: { user: string }) {
  const client = useQueryClient();
  const key = ["spaces", user];
  const {
    data: spaces = [],
    isPending,
    error,
    refetch,
  } = useQuery({
    queryKey: key,
    queryFn: load,
    refetchInterval: supabase ? 20000 : false,
  });
  const [wid, workspace] = useState(""),
    [pid, project] = useState(""),
    [draft, edit] = useState<Draft>(),
    [profileId, setProfileId] = useState<string | null>(null),
    [modal, pop] = useState<Popup>(),
    [input, value] = useState(""),
    [invite, code] = useState("");
  const [q, search] = useState(""),
    [person, filter] = useState(""),
    [priority, rank] = useState(""),
    [filters, expand] = useState(false),
    [dark, theme] = useState(false),
    [menu, toggle] = useState(false),
    [note, notify] = useState<Notice | null>(null),
    [busy, setBusy] = useState(false);
  const locked = useRef(false);
  const { view, setView } = useUI();
  const s = spaces.find((w) => w.id === wid) || spaces[0];
  const p = s?.projects.find((p) => p.id === pid) || s?.projects[0];
  useEffect(() => {
    theme(localStorage.getItem("flow-theme") === "dark");
    const reload = () => {
      if (!locked.current) void refetch();
    };
    window.addEventListener("storage", reload);
    const channel = supabase
      ?.channel("changes-" + user)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "fs_signals",
          filter: "reader=eq." + user,
        },
        reload,
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "fs_signals",
          filter: "reader=eq." + user,
        },
        reload,
      )
      .subscribe();
    return () => {
      window.removeEventListener("storage", reload);
      if (channel) void supabase?.removeChannel(channel);
    };
  }, [user, refetch]);
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => notify(null), note.tone === "error" ? 6500 : 4500);
    return () => clearTimeout(t);
  }, [note]);
  function reset() {
    search("");
    filter("");
    rank("");
    expand(false);
  }
  function go(v: View, id = pid) {
    project(id);
    setView(v);
    reset();
    toggle(false);
    edit(undefined);
    pop(undefined);
  }
  function switchTo(id: string) {
    workspace(id);
    code("");
    go("Board", "");
  }
  function popup(v: Popup) {
    value("");
    pop(v);
    toggle(false);
  }
  function fail(e: unknown) {
    notify(errorNoticeFromUnknown(e));
  }
  async function send(op: Action, file?: File) {
    if (locked.current) return false;
    locked.current = true;
    setBusy(true);
    try {
      const valid = action.safeParse(op);
      if (!valid.success)
        throw Error("Periksa isian, panjang teks dan tanggal.");
      const cmd = {
        workspace: s.id,
        project: p?.id,
        version: s.version,
        request: uuid(),
        op: valid.data,
      };
      if (op.type === "move" || op.type === "order") {
        await client.cancelQueries({ queryKey: key });
        const preview = apply(s, cmd, s.members[user]);
        client.setQueryData(
          key,
          spaces.map((w) => (w.id === s.id ? preview : w)),
        );
      }
      if (
        file &&
        (file.size > 2097152 ||
          !["image/jpeg", "image/png", "application/pdf"].includes(file.type))
      )
        throw Error("Gunakan PNG, JPEG atau PDF hingga 2 MB");
      const bytes = file
        ? await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result).split(",")[1]);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          })
        : undefined;
      const result = await execute(cmd, bytes, file?.type);
      const fresh = await refetch();
      if (result.invite) code(result.invite);
      if (fresh.error) {
        notify(
          createNotice(
            "error",
            "Tersimpan, tetapi gagal memuat ulang. Periksa koneksi.",
          ),
        );
        return true;
      }
      if (op.type === "project")
        go(
          "Board",
          fresh.data?.find((w) => w.id === s.id)?.projects.at(-1)?.id,
        );
      const okMsg = successMessageForAction(op);
      if (okMsg) notify(createNotice("success", okMsg));
      return true;
    } catch (e) {
      client.setQueryData(key, spaces);
      fail(e);
      await refetch();
      return false;
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  async function submit() {
    try {
      if (modal === "Workspace baru" || modal === "Gabung workspace") {
        let id: string;
        if (modal === "Workspace baru") id = await createSpace(input.trim());
        else {
          const [workspace, code] = input.trim().split(".");
          id = (
            await execute({
              workspace,
              request: uuid(),
              version: 0,
              op: { type: "join", code },
            })
          ).id;
        }
        await refetch();
        switchTo(id);
        notify(
          createNotice(
            "success",
            modal === "Workspace baru"
              ? "Workspace berhasil ditambahkan"
              : "Berhasil bergabung ke workspace",
          ),
        );
      } else if (
        !(await send({
          type: modal === "Proyek baru" ? "project" : "column",
          name: input.trim(),
        }))
      )
        return;
      pop(undefined);
    } catch (e) {
      fail(e);
    }
  }
  const notice = (
    <AlertBar notice={note} onClose={() => notify(null)} floating />
  );
  const choices = (
    <>
      <button onClick={() => popup("Workspace baru")}>
        <Plus />
        Workspace baru
      </button>
      {supabase && (
        <button onClick={() => popup("Gabung workspace")}>
          Gabung workspace
        </button>
      )}
      {supabase && (
        <button onClick={() => supabase?.auth.signOut()}>
          <LogOut />
          Keluar
        </button>
      )}
    </>
  );
  const dialog = modal && (
    <Modal title={modal} close={() => pop(undefined)}>
      {modal === "Workspace" ? (
        <>
          {spaces.map((w) => (
            <button key={w.id} onClick={() => switchTo(w.id)}>
              <Layers />
              {w.name}
            </button>
          ))}
          {choices}
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <input
            autoFocus
            required
            maxLength={80}
            placeholder={
              modal === "Gabung workspace" ? "Kode undangan" : "Nama"
            }
            value={input}
            onChange={(e) => value(e.target.value)}
          />
          <button className="primary" disabled={!input.trim() || busy}>
            Simpan
          </button>
        </form>
      )}
      {note && <AlertBar notice={note} onClose={() => notify(null)} />}
    </Modal>
  );
  if (isPending) return <Splash label="Memuat workspace…" />;
  if (error)
    return (
      <div className="center">
        <p>{error.message}</p>
        <button onClick={() => refetch()}>Coba lagi</button>
        {supabase && (
          <button onClick={() => supabase?.auth.signOut()}>Keluar</button>
        )}
      </div>
    );
  if (!s)
    return (
      <div className="center">
        <div className="panel auth">
          <Logo />
          <h2>Mulai kolaborasi</h2>
          {choices}
        </div>
        {dialog}
      </div>
    );
  const member = s.members[user],
    guest = member.role === "guest",
    manager = p?.roles[user] === "manager";
  const open = (t: Task) => edit({ id: t.id, column: t.column });
  const ctx: Shared = { s, p, user, open, send };
  const items =
    p?.tasks.filter(
      (t) =>
        (!person ||
          (person === "none"
            ? !t.assignees.length
            : t.assignees.includes(person))) &&
        (!priority || priority === t.priority) &&
        [t.title, t.label, t.description]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase()) &&
        (view !== "Tugas saya" || t.assignees.includes(user)),
    ) || [];
  const unread = s.alerts.filter((n) => !n.read).length;
  const canCreate =
    canManage(s, user) || s.projects.some((x) => x.roles[user] === "manager");
  const add = (column: string) => edit({ column });
  return (
    <div className={"shell " + (dark ? "dark " : "") + (menu ? "toggled" : "")}>
      {menu && (
        <button
          aria-label="Tutup navigasi"
          className="scrim"
          onClick={() => toggle(false)}
        />
      )}
      <aside>
        <Logo />
        <button className="workspace" onClick={() => popup("Workspace")}>
          <i>{s.name[0]}</i>
          <div>
            <b>{s.name}</b>
            <small>{supabase ? "Workspace" : "Demo lokal"}</small>
          </div>
          <ChevronsUpDown />
        </button>
        <nav>
          {nav
            .filter(
              ([v]) => !guest || !["Chat", "Anggota", "Inbox"].includes(v),
            )
            .map(([v, Icon]) => (
              <button
                key={v}
                onClick={() => go(v)}
                className={view === v ? "selected" : ""}
              >
                <Icon />
                {v}
                {v === "Inbox" && !!unread && (
                  <small className="badge">{unread}</small>
                )}
              </button>
            ))}
        </nav>
        <div className="row between caption">
          PROYEK{" "}
          {canCreate && (
            <button title="Proyek baru" onClick={() => popup("Proyek baru")}>
              <Plus />
            </button>
          )}
        </div>
        <nav>
          {s.projects.map((item, i) => (
            <button
              key={item.id}
              className={item === p ? "selected" : ""}
              onClick={() => go("Board", item.id)}
            >
              <i className={"square a" + (i % 5)} />
              {item.name}
            </button>
          ))}
        </nav>
        <div className="account">
          <button
            type="button"
            className="account-trigger"
            aria-label={"Buka profil " + member.name}
            onClick={() => {
              setProfileId(user);
              toggle(false);
            }}
          >
            <Avatars s={s} ids={[user]} />
            <div>
              <b>{member.name}</b>
              <small>{member.role}</small>
            </div>
          </button>
          <button title="Workspace" onClick={() => popup("Workspace")}>
            <Settings2 />
          </button>
        </div>
      </aside>
      <main>
        <header className="between row">
          <div className="row">
            <button aria-label="Navigasi" onClick={() => toggle(!menu)}>
              <PanelLeft className="desktop" />
              <Menu className="mobile" />
            </button>
            <span className="desktop">Proyek</span>
            <ChevronRight className="desktop" />
            <b>{p?.name || s.name}</b>
          </div>
          <div className="row">
            <button
              aria-label="Tema"
              onClick={() => {
                theme(!dark);
                localStorage.setItem("flow-theme", dark ? "light" : "dark");
              }}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            {!guest && (
              <button
                aria-label="Notifikasi"
                className="bell"
                onClick={() => go("Inbox")}
              >
                <Bell />
                {!!unread && <i />}
              </button>
            )}
            <button
              type="button"
              className="profile-btn"
              title={"Profil " + member.name}
              aria-label={"Profil " + member.name}
              onClick={() => setProfileId(user)}
            >
              <Avatars s={s} ids={[user]} />
            </button>
          </div>
        </header>
        <div className="content">
          <div className="row between hero">
            <div className="row">
              <i className="symbol">
                <PanelsTopLeft />
              </i>
              <h1>{p?.name || s.name}</h1>
            </div>
            <div className="row">
              {p && <Avatars s={s} ids={Object.keys(p.roles)} />}
              {!guest && (
                <button className="bordered" onClick={() => go("Anggota")}>
                  <UserPlus />
                  <span className="desktop">Anggota</span>
                </button>
              )}
            </div>
          </div>
          {p && (
            <div className="tabs">
              {tabs
                .filter(([v]) => !guest || !["Chat", "Lampiran"].includes(v))
                .map(([v, Icon]) => (
                  <button
                    key={v}
                    className={view === v ? "active" : ""}
                    onClick={() => go(v)}
                  >
                    <Icon />
                    {v}
                  </button>
                ))}
            </div>
          )}
          {p && !["Anggota", "Inbox", "Chat"].includes(view) && (
            <>
              <div className="row between toolbar">
                <div className="row wrap toolbar-left">
                  <label className="search">
                    <Search />
                    <input
                      placeholder="Cari tugas…"
                      value={q}
                      onChange={(e) => search(e.target.value)}
                    />
                  </label>
                  {!guest && (
                    <div
                      className="row quick-avatars"
                      role="group"
                      aria-label="Filter cepat anggota"
                    >
                      <button
                        type="button"
                        className={
                          "avatar-filter" + (person === "none" ? " active" : "")
                        }
                        title="Tanpa PIC"
                        aria-label="Filter tanpa PIC"
                        onClick={() => filter(person === "none" ? "" : "none")}
                      >
                        <UserRound size={14} />
                      </button>
                      {Object.keys(p.roles).map((id) => {
                        const memberName = s.members[id]?.name || "Anggota";
                        return (
                          <button
                            key={id}
                            type="button"
                            className={
                              "avatar-filter" + (person === id ? " active" : "")
                            }
                            title={"Filter " + memberName}
                            aria-label={"Filter " + memberName}
                            onClick={() => filter(person === id ? "" : id)}
                          >
                            <Avatars s={s} ids={[id]} />
                          </button>
                        );
                      })}
                    </div>
                  )}
                  <button
                    className={
                      "bordered " +
                      (filters || priority || person ? "selected" : "")
                    }
                    onClick={() => expand(!filters)}
                  >
                    <SlidersHorizontal />
                    <span className="desktop">Filter</span>
                  </button>
                </div>
                <div className="row">
                  {manager && view === "Board" && (
                    <button
                      title="Kolom baru"
                      onClick={() => popup("Kolom baru")}
                    >
                      <Plus />
                      <span className="desktop">Kolom</span>
                    </button>
                  )}
                  {!guest && (
                    <button
                      className="primary"
                      onClick={() => add(p.columns[0].id)}
                    >
                      <Plus />
                      Tugas baru
                    </button>
                  )}
                </div>
              </div>
              {filters && (
                <div className="row wrap filter">
                  <select
                    value={person}
                    onChange={(e) => filter(e.target.value)}
                  >
                    <option value="">Semua PIC</option>
                    <option value="none">Tanpa PIC</option>
                    {Object.keys(p.roles).map((id) => (
                      <option key={id} value={id}>
                        {s.members[id]?.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={priority}
                    onChange={(e) => rank(e.target.value)}
                  >
                    <option value="">Semua prioritas</option>
                    {priorities.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                  <button onClick={reset}>Reset</button>
                </div>
              )}
            </>
          )}
          {view === "Anggota" && !guest ? (
            <Members
              key={s.id}
              {...ctx}
              invite={invite}
              onProfile={(id) => setProfileId(id)}
            />
          ) : view === "Inbox" ? (
            <div className="panel">
              <div className="row between">
                <h2>Inbox</h2>
                <button onClick={() => send({ type: "read" })}>
                  Tandai semua dibaca
                </button>
              </div>
              {!s.alerts.length && <p>Belum ada penugasan.</p>}
              {s.alerts
                .slice()
                .reverse()
                .map((n) => {
                  const proj = s.projects.find((x) => x.id === n.project),
                    t = proj?.tasks.find((t) => t.id === n.task);
                  return (
                    t &&
                    proj && (
                      <button
                        className="line"
                        key={n.id}
                        onClick={() => {
                          go("Board", proj.id);
                          open(t);
                        }}
                      >
                        <b>
                          {n.read ? "" : "● "} {t.title}
                        </b>
                        <span>{proj.name}</span>
                      </button>
                    )
                  );
                })}
            </div>
          ) : !p ? (
            <div className="panel">
              Belum ada proyek. Minta manager memberikan akses.
              {canCreate && (
                <button onClick={() => popup("Proyek baru")}>
                  Buat proyek
                </button>
              )}
            </div>
          ) : view === "Board" ? (
            <Board {...ctx} tasks={items} add={add} />
          ) : view === "Kalender" ? (
            <Calendar tasks={items} open={open} />
          ) : view === "Dashboard" ? (
            <Dashboard
              key={s.id}
              ctx={ctx}
              items={items}
              onSelectProject={(id) => go("Board", id)}
              onViewList={() => go("Daftar")}
              onFilterMember={(id) => filter(person === id ? "" : id)}
            />
          ) : view === "Lampiran" && !guest ? (
            <AttachmentsView
              ctx={ctx}
              items={items}
              onError={(msg) => notify(createNotice("error", msg))}
            />
          ) : view === "Chat" && !guest ? (
            <Chat
              key={p.id}
              ctx={ctx}
              convert={(source) => edit({ column: p.columns[0].id, source })}
            />
          ) : (
            <List ctx={ctx} items={items} />
          )}
        </div>
      </main>
      {dialog}
      {draft && p && (
        <Editor
          key={draft.id || draft.column}
          ctx={ctx}
          draft={draft}
          close={() => edit(undefined)}
          notify={notify}
          note={note}
        />
      )}
      {profileId && (
        <ProfileModal
          space={s}
          memberId={profileId}
          currentUserId={user}
          activeProjectId={p?.id}
          close={() => setProfileId(null)}
          onSelectProject={(id) => go("Board", id)}
        />
      )}
      {!draft && !modal && !profileId && notice}
      <span aria-live="polite" className="sr-only">
        {busy ? "Menyimpan" : ""}
      </span>
    </div>
  );
}
