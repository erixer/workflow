import { test } from "node:test";
import assert from "node:assert/strict";
import { sample, me, blank } from "../src/lib/demo";
import {
  action,
  apply,
  uuid,
  visible,
  today,
  late,
  type Action,
} from "../src/lib/domain";
function fixture() {
  const s = sample(),
    p = s.projects[0],
    t = p.tasks[0],
    member = Object.values(s.members)[1];
  const cmd = (op: Action) => ({
    workspace: s.id,
    project: p.id,
    request: uuid(),
    version: 0,
    op,
  });
  const move = cmd({
    type: "move",
    column: p.columns[3].id,
    task: t.id,
    before: null,
  });
  return { s, p, t, cmd, move, member };
}
test("move atomic and idempotent", () => {
  const { s, p, t, move } = fixture();
  const next = apply(s, move, me);
  assert.equal(next.projects[0].tasks.at(-1)?.column, p.columns[3].id);
  assert.equal(t.column, p.columns[0].id);
  assert.deepEqual(apply(next, move, me), next);
  assert.throws(() => apply(next, { ...move, request: uuid() }, me), /Konflik/);
});
test("anchor must belong to destination", () => {
  const { s, p, t, cmd } = fixture();
  assert.throws(() =>
    apply(
      s,
      cmd({
        type: "move",
        column: p.columns[1].id,
        task: t.id,
        before: p.tasks[1].id,
      }),
      me,
    ),
  );
});
test("nonmember cannot read or move", () => {
  const { s, move } = fixture();
  const stranger = { id: uuid(), name: "X" };
  assert.throws(() => visible(s, stranger.id));
  assert.throws(() => apply(s, move, stranger));
});
test("workspace membership does not reveal another project", () => {
  const { s, member, cmd } = fixture();
  assert.equal(visible(s, member.id).projects.length, 1);
  assert.throws(() =>
    apply(s, cmd({ type: "column", name: "Secret" }), member),
  );
  assert.throws(() =>
    apply(
      s,
      { ...cmd({ type: "message", text: "Hello" }), project: s.projects[1].id },
      member,
    ),
  );
});
test("guest sees only shared card without comments or files", () => {
  const { s, t, cmd, move } = fixture();
  const id = uuid();
  s.members[id] = { id, role: "guest", name: "G" };
  const next = apply(s, cmd({ type: "share", user: id, task: t.id }), me);
  const view = visible(next, id);
  assert.equal(view.projects[0].tasks.length, 1);
  assert.equal(view.projects[0].tasks[0].comments.length, 0);
  assert.equal(view.projects[0].messages.length, 0);
  assert.throws(() => apply(next, { ...move, version: 1 }, s.members[id]));
});
test("invite is single use, bound to recipient and expiry", () => {
  const { s, cmd } = fixture();
  const email = "test@example.org",
    context = { email, hash: "test" },
    u = { id: uuid(), name: "test" };
  const invited = apply(
    s,
    cmd({ type: "invite", email, guest: false }),
    me,
    context,
    new Date(0),
  );
  const join = cmd({ type: "join", code: uuid() });
  assert.throws(() =>
    apply(
      invited,
      join,
      u,
      { ...context, email: "other@example.org" },
      new Date(1),
    ),
  );
  assert.throws(() => apply(invited, join, u, context, new Date(86400001)));
  const joined = apply(invited, join, u, context, new Date(2));
  assert.throws(() =>
    apply(joined, { ...join, request: uuid() }, u, context, new Date(3)),
  );
  assert.equal(visible(joined, u.id).projects.length, 0);
});
test("conversion and assignment exactly once on retry", () => {
  const { s, p, cmd, member } = fixture();
  const create = cmd({
    type: "save",
    column: p.columns[0].id,
    fields: { ...blank, title: "A", assignees: [member.id] },
    source: p.messages[0].id,
  });
  const next = apply(s, create, me);
  assert.equal(visible(next, member.id).alerts.length, 1);
  assert.throws(() =>
    apply(next, { ...create, request: uuid(), version: 1 }, me),
  );
  assert.deepEqual(apply(next, create, me), next);
});
test("whitespace title invalid", () => {
  const { p } = fixture();
  assert.equal(
    action.safeParse({
      type: "save",
      fields: { ...blank, title: " " },
      column: p.columns[0].id,
    }).success,
    false,
  );
});
test("local date boundary and overdue", () => {
  const { p, t } = fixture();
  const date = today(new Date("2026-12-20T17:00:00Z"));
  assert.equal(date, "2026-12-21");
  assert.equal(late(p, { ...t, due: date }, date), false);
  assert.equal(late(p, { ...t, due: "2026-12-20" }, date), true);
  assert.equal(
    late(p, { ...t, column: p.columns[3].id, due: "2026-12-20" }, date),
    false,
  );
});
test("last manager cannot lose access", () => {
  const { s, cmd } = fixture();
  assert.throws(() =>
    apply(s, cmd({ type: "access", user: me.id, role: "none" }), me),
  );
});
test("supporters require project membership, deduplicate, hide from guest, and clean up on revoke", () => {
  const { s, p, t, cmd } = fixture();
  const supporter = Object.values(s.members).find(
    (m) => m.id !== me.id && !t.assignees.includes(m.id),
  )!;
  const strangerId = uuid();
  assert.throws(() =>
    apply(
      s,
      cmd({
        type: "save",
        task: t.id,
        column: t.column,
        fields: { ...t, supporters: [strangerId] },
      }),
      me,
    ),
  );

  const saved = apply(
    s,
    cmd({
      type: "save",
      task: t.id,
      column: t.column,
      fields: {
        ...t,
        assignees: [me.id],
        supporters: [supporter.id, supporter.id],
      },
    }),
    me,
  );
  const updatedTask = saved.projects[0].tasks.find((x) => x.id === t.id)!;
  assert.deepEqual(updatedTask.supporters, [supporter.id]);
  assert.equal(
    saved.alerts.filter((a) => a.user === supporter.id && a.task === t.id)
      .length,
    1,
  );

  const guestId = uuid();
  saved.members[guestId] = { id: guestId, name: "Tamu", role: "guest" };
  saved.projects[0].shares[guestId] = [t.id];
  const guestView = visible(saved, guestId);
  assert.deepEqual(guestView.projects[0].tasks[0].supporters, []);

  const revoked = apply(
    saved,
    {
      workspace: saved.id,
      project: p.id,
      request: uuid(),
      version: saved.version,
      op: { type: "access", user: supporter.id, role: "none" },
    },
    me,
  );
  assert.deepEqual(
    revoked.projects[0].tasks.find((x) => x.id === t.id)?.supporters,
    [],
  );
});
test("deleteColumn requires manager, empty column, and at least one remaining column", () => {
  const { s, p, cmd, member } = fixture();

  // Tambah kolom kosong baru lalu hapus sebagai manager
  const withExtra = apply(s, cmd({ type: "column", name: "Arsip Uji" }), me);
  const extraCol = withExtra.projects[0].columns.at(-1)!;

  // Member biasa tidak boleh menghapus kolom
  assert.throws(
    () =>
      apply(
        withExtra,
        {
          workspace: withExtra.id,
          project: p.id,
          request: uuid(),
          version: withExtra.version,
          op: { type: "deleteColumn", column: extraCol.id },
        },
        member,
      ),
    /Akses ditolak/,
  );

  // Kolom yang masih berisi tugas ditolak
  assert.throws(
    () =>
      apply(
        withExtra,
        {
          workspace: withExtra.id,
          project: p.id,
          request: uuid(),
          version: withExtra.version,
          op: { type: "deleteColumn", column: p.columns[0].id },
        },
        me,
      ),
    /Pindahkan atau hapus tugas/,
  );

  // Kolom kosong berhasil dihapus oleh manager
  const deleted = apply(
    withExtra,
    {
      workspace: withExtra.id,
      project: p.id,
      request: uuid(),
      version: withExtra.version,
      op: { type: "deleteColumn", column: extraCol.id },
    },
    me,
  );
  assert.equal(
    deleted.projects[0].columns.some((c) => c.id === extraCol.id),
    false,
  );

  // Tidak boleh menghapus kolom terakhir
  const singleColSpace = structuredClone(s);
  singleColSpace.projects[0].columns = [singleColSpace.projects[0].columns[0]];
  singleColSpace.projects[0].tasks = [];
  assert.throws(
    () =>
      apply(
        singleColSpace,
        cmd({
          type: "deleteColumn",
          column: singleColSpace.projects[0].columns[0].id,
        }),
        me,
      ),
    /Minimal harus ada satu kolom/,
  );
});
