import test from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { build, users, uid, hash, assetKey } from "../scripts/fixture";
import { action, apply, visible, type Space } from "../src/lib/domain";
const ids = users.map((_, i) => uid("user" + i));
const now = new Date("2026-12-20T16:59:00Z");
const code = uid("join");
test("full seed fits domain constraints for all roles and one-use invitation", () => {
  const docs = build(ids, code, now);
  const [a, b] = docs;
  assert.equal(visible(a, ids[5]).projects[0].tasks.length, 2);
  assert.equal(visible(a, ids[5]).projects[0].tasks[0].files.length, 0);
  assert.equal(visible(a, ids[1]).projects.length, 2);
  assert.equal(visible(b, ids[0]).projects.length, 1);
  assert.throws(() => visible(a, ids[6]));
  assert.equal(a.projects[0].tasks[3].files[0].path, assetKey);
  assert.equal(a.projects[0].tasks[0].due, "2026-12-20");
  const join = {
    workspace: a.id,
    version: 0,
    request: uid("req"),
    op: { type: "join" as const, code },
  };
  const u = { id: ids[7], name: users[7].name };
  const context = { email: users[7].email, hash: hash(code) };
  const joined = apply(a, join, u, context, now);
  assert.equal(visible(joined, u.id).projects.length, 0);
  assert.equal(joined.invites.length, 0);
  for (const s of docs) {
    assert.ok(Buffer.byteLength(JSON.stringify(s)) < 4194304);
    for (const p of s.projects) {
      assert.ok(Object.values(p.roles).includes("manager"));
      for (const t of p.tasks) {
        action.parse({ type: "save", column: t.column, fields: t });
        assert.ok(t.assignees.every((id) => p.roles[id]));
        assert.ok(p.columns.some((c) => c.id === t.column));
        assert.ok(!t.source || p.messages.some((m) => m.id === t.source));
        assert.ok(
          [...t.history, ...t.comments, ...p.messages].every(
            (m) => p.roles[m.author] && Number.isFinite(Date.parse(m.time)),
          ),
        );
      }
    }
    assert.equal(s.alerts.length, s.projects.length * 15);
  }
});
test("SQL seed against PGlite, totals and rerun preserve edits", async () => {
  const db = new PGlite();
  try {
    await db.exec(`create role authenticated;create role anon;create role service_role bypassrls;
create schema auth;create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$select null::uuid$$;
create schema storage;create table storage.buckets(id text,name text,public boolean,file_size_limit int,allowed_mime_types text[]);
create table storage.objects(bucket_id text,name text);
create publication supabase_realtime;`);
    const sql = await readFile("supabase/seed.sql", "utf8");
    const verify = await readFile("supabase/verify.sql", "utf8");
    await db.exec(
      await readFile("supabase/migrations/202612200001_flowspace.sql", "utf8"),
    );
    await db.exec(sql);
    assert.equal((await db.query(verify)).rows.length, 0);
    for (const [i, u] of users.entries())
      await db.query("insert into auth.users values ($1,$2,now())", [
        ids[i],
        u.email,
      ]);
    await db.exec(sql);
    const report = (await readFile("docs/DATABASE.md", "utf8"))
      .split("~~~sql")[1]
      .split("~~~")[0];
    const grouped = await db.query<{ tasks: number }>(report);
    assert.equal(grouped.rows.length, 20);
    assert.ok(grouped.rows.every((r) => Number(r.tasks) === 3));
    const rows = (await db.query<Record<string, number>>(verify)).rows;
    assert.equal(rows.length, 2);
    for (const [field, expected] of Object.entries({
      signals: 9,
      members: 9,
      projects: 5,
      columns: 20,
      messages: 40,
      tasks: 60,
      comments: 120,
      checks: 180,
      activities: 105,
      alerts: 75,
      attachments: 0,
      invalid_columns: 0,
      invalid_assignees: 0,
      missing_files: 0,
    }))
      assert.equal(
        rows.reduce((acc, r) => acc + Number(r[field]), 0),
        expected,
        field,
      );
    const doc = (
      await db.query<{ data: Space }>("select data from fs_spaces order by id")
    ).rows[0].data;
    assert.equal(visible(doc, ids[5]).projects[0].tasks.length, 2);
    assert.ok(!JSON.stringify(doc).includes("__"));
    await db.exec(
      "update fs_spaces set data=jsonb_set(data,'{name}',to_jsonb('Edited'::text))",
    );
    await db.exec(sql);
    assert.deepEqual(
      (await db.query<{ workspace: string }>(verify)).rows.map(
        (r) => r.workspace,
      ),
      ["Edited", "Edited"],
    );
  } finally {
    await db.close();
  }
});
