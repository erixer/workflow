import { createClient } from "@supabase/supabase-js";
import { randomBytes, randomUUID } from "node:crypto";
import { readFileSync, existsSync, writeFileSync } from "node:fs";
import { assetKey, users, build, seedTag, uid, hash } from "./fixture";
const path = ".seed.local.json";
export async function provision() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    secret = process.env.SUPABASE_SECRET_KEY;
  if (
    !url ||
    !secret ||
    process.env.FLOWSPACE_SEED_TARGET !== url ||
    process.env.NODE_ENV === "production"
  )
    throw Error(
      "Isi FLOWSPACE_SEED_TARGET dengan URL Supabase pengembangan yang sama di .env.local. Jangan gunakan produksi.",
    );
  const parsed = new URL(url);
  if (
    parsed.origin !== url ||
    !(
      parsed.protocol === "https:" ||
      ["localhost", "127.0.0.1"].includes(parsed.hostname)
    )
  )
    throw Error(
      "Gunakan origin tanpa slash akhir dan HTTPS untuk host nonlokal.",
    );
  const client = createClient(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const table = () => client.from("fs_spaces");
  const ws = [uid("space0"), uid("space1")];
  const { data: existing, error } = await table().select("id").in("id", ws);
  if (error) throw Error("Periksa koneksi, secret dan migrasi awal.");
  if (existing?.length) {
    if (existing.length !== 2)
      throw Error(
        "Seed parsial terdeteksi. Periksa kedua workspace, tidak ada perubahan.",
      );
    console.log(
      "Dua ID seed sudah ada. Isi, akun dan password tidak diubah. Jalankan verify.sql.",
    );
    return;
  }
  const asset = readFileSync("supabase/fixtures/FlowSpace-ERD.png");
  const state: {
    url: string;
    code: string;
    users: { name: string; email: string; password: string }[];
  } = existsSync(path)
    ? JSON.parse(readFileSync(path, "utf8"))
    : {
        url,
        code: randomUUID(),
        users: users.map((u) => ({
          ...u,
          password: randomBytes(22).toString("base64url") + "aB9!",
        })),
      };
  if (
    state.url !== url ||
    state.users.length !== 8 ||
    state.users.some((u, i) => u.email !== users[i].email || !u.password)
  )
    throw Error(
      "File lokal sudah dipakai untuk target berbeda atau tidak lengkap.",
    );
  const ids: string[] = [];
  if (!existsSync(path))
    writeFileSync(
      path,
      JSON.stringify(
        { ...state, invitation: ws[0] + "." + state.code },
        null,
        2,
      ),
      { mode: 0o600, flag: "wx" },
    );
  const admin = client.auth.admin;
  const accounts = new Map<string, string>();
  for (let page = 1; ; page++) {
    const { data, error } = await admin.listUsers({ page, perPage: 100 });
    if (error) throw Error("Tidak dapat membaca daftar akun Auth.");
    for (const u of data.users) {
      const email = u.email?.toLowerCase();
      if (!email || !users.some((x) => x.email === email)) continue;
      if (
        u.app_metadata?.seed !== seedTag ||
        u.app_metadata?.seed_id !== hash(state.code)
      )
        throw Error("Email seed sudah digunakan. Tidak menimpa akun yang ada.");
      accounts.set(email, u.id);
    }
    if (data.users.length < 100) break;
  }
  for (const u of state.users) {
    const found = accounts.get(u.email);
    if (found) {
      ids.push(found);
      continue;
    }
    const { data, error } = await admin.createUser({
      email: u.email,
      password: u.password,
      email_confirm: true,
      user_metadata: { name: u.name },
      app_metadata: { seed: seedTag, seed_id: hash(state.code) },
    });
    if (error || !data.user)
      throw Error(
        "Gagal membuat " +
          u.email +
          ". Periksa konfigurasi Auth dan jalankan ulang dengan file lokal yang sama.",
      );
    ids.push(data.user.id);
  }
  const bucket = client.storage.from("flowspace");
  const { error: upload } = await bucket.upload(assetKey, asset, {
    contentType: "image/png",
    upsert: false,
  });
  if (upload) {
    const { data } = await bucket.download(assetKey);
    if (!data || !Buffer.from(await data.arrayBuffer()).equals(asset))
      throw Error(
        "Upload fixture tidak berhasil. Periksa bucket dan objek yang sudah ada.",
      );
  }
  const docs = build(ids, state.code, new Date());
  const { error: insert } = await table().insert(
    docs.map((data) => ({ id: data.id, version: 0, data })),
  );
  if (insert)
    throw Error(
      "Insert gagal. Akun atau file mungkin sudah tersedia. Jalankan ulang dengan .seed.local.json yang sama.",
    );
  console.log(
    "Seed selesai. Gunakan .seed.local.json untuk login dan kode undangan. Jangan commit atau kirim file tersebut.",
  );
}
