import { test } from "node:test";
import assert from "node:assert/strict";
import { GET, POST } from "../src/app/api/space/route";
import { sample, me } from "../src/lib/demo";
import { uuid } from "../src/lib/domain";
const endpoint = "https://flowspace.invalid/api/space";
test("API rejects unauthenticated requests before database access", async () => {
  assert.equal((await GET(new Request(endpoint))).status, 401);
});
test("API with mocked Auth and Data API strips private fields and detects stale update", async (t) => {
  const s = sample();
  s.invites = [
    {
      email: "internal@example.invalid",
      hash: "reserved",
      expires: 123,
      guest: false,
    },
  ];
  t.after(() => {
    delete process.env.SUPABASE_SECRET_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  });
  process.env.SUPABASE_SECRET_KEY = "mock-backend";
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://isolated.invalid";
  let updated = false;
  t.mock.method(
    globalThis,
    "fetch",
    async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(
        input instanceof Request ? input.url : input.toString(),
      );
      assert.equal(url.hostname, "isolated.invalid");
      if (url.pathname === "/auth/v1/user")
        return Response.json({
          id: me.id,
          email: "test@example.invalid",
          email_confirmed_at: new Date().toISOString(),
        });
      assert.equal(url.pathname, "/rest/v1/fs_spaces");
      if (init?.method === "PATCH") {
        updated = true;
        assert.equal(url.searchParams.get("version"), "eq.0");
        return Response.json([]);
      }
      if (url.searchParams.has("id")) return Response.json([{ data: s }]);
      assert.equal(
        url.searchParams.get("data->members->" + me.id),
        "not.is.null",
      );
      return Response.json([{ data: s }]);
    },
  );
  const headers = {
    Authorization: "Bearer fake-user",
    "Content-Type": "application/json",
  };
  const res = await GET(new Request(endpoint, { headers }));
  assert.equal(res.status, 200);
  const [view] = await res.json();
  assert.deepEqual(view.invites, []);
  assert.deepEqual(view.requests, []);
  const body = {
    workspace: s.id,
    project: s.projects[0].id,
    version: 0,
    request: uuid(),
    op: { type: "message", text: "Simulated edit" },
  };
  const conflict = await POST(
    new Request(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    }),
  );
  assert.equal(conflict.status, 409);
  assert.ok(updated);
});
