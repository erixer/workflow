import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import test from "node:test";
import assert from "node:assert/strict";
import { sample, me } from "../src/lib/demo";
test("migration, CAS, trigger and signal RLS in isolated PostgreSQL", async () => {
  const pg = new PGlite();
  try {
    await pg.exec(`create role authenticated; create role service_role bypassrls; create role anon;
 create schema auth;create function auth.uid() returns uuid language sql stable as $$select current_setting('app.uid')::uuid$$;
 grant usage on schema auth to authenticated;
 create schema storage;create table storage.buckets(id text,name text,public boolean,file_size_limit int,allowed_mime_types text[]);
 create publication supabase_realtime;`);
    await pg.exec(
      await readFile("supabase/migrations/202612200001_flowspace.sql", "utf8"),
    );
    const s = sample();
    await pg.query("insert into fs_spaces(id,data) values ($1,$2)", [s.id, s]);
    const sql =
      "update fs_spaces set version=1,data=jsonb_set(data,'{version}','1') where version=0 returning id";
    assert.equal((await pg.query(sql)).rows.length, 1);
    assert.equal((await pg.query(sql)).rows.length, 0);
    await pg.exec("set role authenticated;set app.uid='" + me.id + "'");
    assert.deepEqual((await pg.query("select version from fs_signals")).rows, [
      { version: 1 },
    ]);
    await assert.rejects(
      pg.query("select * from fs_spaces"),
      /permission denied/,
    );
    await pg.exec("set app.uid='00000000-0000-0000-0000-000000000000'");
    assert.equal((await pg.query("select * from fs_signals")).rows.length, 0);
  } finally {
    await pg.close();
  }
});
