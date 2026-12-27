import { createClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
import { apply, command, space, visible, uuid, type Space } from "@/lib/domain";
import { z } from "zod";
const response = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const digest = (text: string) =>
  createHash("sha256").update(text).digest("hex");
async function handle(req: Request) {
  const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    secret = process.env.SUPABASE_SECRET_KEY;
  if (!token || !url || !secret)
    return response({ error: "Sesi tidak tersedia" }, 401);
  const admin = createClient(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const {
    data: { user },
  } = await admin.auth.getUser(token);
  if (!user?.email_confirmed_at || !user.email || user.is_anonymous)
    return response({ error: "Verifikasi email atau masuk kembali" }, 401);
  const u = {
    id: user.id,
    name:
      String(user.user_metadata?.name || user.email.split("@")[0])
        .trim()
        .slice(0, 60) || "Member",
  };
  const db = () => admin.from("fs_spaces");
  const bucket = admin.storage.from("flowspace");
  if (req.method === "GET") {
    const { data, error } = await db()
      .select("data")
      .not("data->members->" + u.id, "is", null)
      .order("id");
    if (error)
      return response(
        { error: "Periksa migrasi dan konfigurasi Supabase" },
        503,
      );
    return response(data.map((row) => visible(row.data, u.id)));
  }
  if (Number(req.headers.get("content-length")) > 3200000)
    return response({ error: "File terlalu besar" }, 413);
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return response({ error: "JSON diperlukan" }, 415);
  const reader = req.body?.getReader();
  if (!reader) return response({ error: "Data kosong" }, 400);
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > 3200000) {
      await reader.cancel();
      return response({ error: "Data terlalu besar" }, 413);
    }
    chunks.push(value);
  }
  const body = JSON.parse(Buffer.concat(chunks).toString());
  if (body.create) {
    const s = space(z.string().trim().min(1).max(80).parse(body.create), u);
    const { error } = await db().insert({ id: s.id, data: s });
    if (error) return response({ error: "Gagal membuat workspace" }, 500);
    return response({ id: s.id });
  }
  const id = z.uuid().parse(body.workspace);
  const { data: row, error } = await db()
    .select("data")
    .eq("id", id)
    .maybeSingle();
  if (error || !row)
    return response({ error: "Workspace tidak tersedia" }, 403);
  const s: Space = row.data;
  if (body.download) {
    const file = visible(s, u.id)
      .projects.flatMap((p) => p.tasks)
      .flatMap((t) => t.files)
      .find((f) => f.id === body.download);
    if (!file) return response({ error: "File tidak tersedia" }, 403);
    const { data } = await bucket.createSignedUrl(
      file.path,
      60,
      body.inline ? undefined : { download: file.name },
    );
    if (!data) return response({ error: "File tidak tersedia" }, 404);
    return response({ url: data.signedUrl });
  }
  const cmd = command.parse(body);
  const a = cmd.op;
  const code = uuid();
  const path = a.type === "file" ? s.id + "/" + uuid() : undefined;
  const next = apply(s, cmd, u, {
    hash: digest(a.type === "join" ? a.code : code),
    email: user.email,
    file: path,
  });
  if (next.version === s.version) return response({ id });
  if (path) {
    const bytes = Buffer.from(
      z.string().max(2800000).parse(body.bytes),
      "base64",
    );
    const prefix = bytes.subarray(0, 8).toString("hex");
    const contentType =
      prefix === "89504e470d0a1a0a"
        ? "image/png"
        : prefix.startsWith("ffd8ff")
          ? "image/jpeg"
          : prefix.startsWith("255044462d")
            ? "application/pdf"
            : "";
    if (!contentType || bytes.length > 2097152)
      return response({ error: "Gunakan PNG, JPEG atau PDF hingga 2 MB" }, 400);
    const { error } = await bucket.upload(path, bytes, { contentType });
    if (error)
      return response({ error: "Upload gagal. Periksa bucket privat" }, 500);
  }
  const { data: ok, error: writeError } = await db()
    .update({ data: next, version: next.version })
    .eq("id", id)
    .eq("version", s.version)
    .select("id");
  if (writeError || !ok?.length) {
    if (path && !writeError) await bucket.remove([path]);
    return response(
      {
        error: writeError
          ? "Gagal menyimpan. Periksa kapasitas workspace."
          : "Konflik versi, periksa perubahan terbaru.",
      },
      409,
    );
  }
  if (a.type === "delete") {
    const paths = s.projects
      .find((p) => p.id === cmd.project)
      ?.tasks.find((t) => t.id === a.task)
      ?.files.map((f) => f.path);
    if (paths?.length) await bucket.remove(paths);
  }
  return response({
    id,
    invite: a.type === "invite" ? id + "." + code : undefined,
  });
}
async function run(req: Request) {
  try {
    return await handle(req);
  } catch (e) {
    const reason = e instanceof Error ? e.message : "";
    return response(
      {
        error:
          /^(Akses|Undangan|Konflik|Harus|Pesan|Tugas|Tujuan|Tunjuk|Item|Kolom|Minimal|Pindahkan)/.test(
            reason,
          )
            ? reason
            : "Permintaan tidak valid atau layanan tidak tersedia",
      },
      400,
    );
  }
}
export { run as GET, run as POST };
