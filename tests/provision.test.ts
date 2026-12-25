import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, readFile, copyFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { provision } from "../scripts/provision";
import { hash, uid } from "../scripts/fixture";
import type { Space } from "../src/lib/domain";
test("isolated seed orchestrator exercises Auth, private object upload and atomic batch via mocked fetch", async (t) => {
  const initial = process.cwd(),
    dir = await mkdtemp(join(tmpdir(), "flowspace-test-"));
  const env = { ...process.env };
  t.after(async () => {
    process.chdir(initial);
    process.env = env;
    await rm(dir, { recursive: true, force: true });
  });
  const file = "supabase/fixtures/FlowSpace-ERD.png";
  await mkdir(join(dir, "supabase/fixtures"), { recursive: true });
  await copyFile(file, join(dir, file));
  process.chdir(dir);
  process.env = { ...process.env, NODE_ENV: "test" };
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://seed.invalid";
  process.env.SUPABASE_SECRET_KEY = "fake-only";
  process.env.FLOWSPACE_SEED_TARGET = "";
  await assert.rejects(provision(), /FLOWSPACE_SEED_TARGET/);
  process.env.FLOWSPACE_SEED_TARGET = "https://seed.invalid";
  let calls = 0,
    uploads = 0;
  let rows: { id: string; data: Space }[] = [];
  t.mock.method(
    globalThis,
    "fetch",
    async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(
        input instanceof Request ? input.url : input.toString(),
      );
      assert.equal(url.hostname, "seed.invalid");
      const post = init?.method === "POST";
      if (url.pathname === "/rest/v1/fs_spaces") {
        if (post) {
          rows = JSON.parse(String(init?.body));
          return new Response(null, { status: 201 });
        }
        return Response.json(rows.map(({ id }) => ({ id })));
      }
      if (url.pathname === "/auth/v1/admin/users") {
        if (!post) return Response.json({ users: [] });
        calls++;
        return Response.json({ id: uid("user" + (calls - 1)) });
      }
      if (url.pathname.startsWith("/storage/v1/object/flowspace/")) {
        uploads++;
        return Response.json({ Key: "test" });
      }
      throw Error("unexpected mock path");
    },
  );
  await provision();
  await provision();
  assert.equal(rows.length, 2);
  assert.equal(calls, 8);
  assert.equal(uploads, 1);
  const credentials = JSON.parse(await readFile(".seed.local.json", "utf8"));
  assert.equal(credentials.users.length, 8);
  assert.equal(rows[0].data.invites[0].hash, hash(credentials.code));
});
