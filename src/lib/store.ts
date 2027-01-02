import { createClient } from "@supabase/supabase-js";
import { create } from "zustand";
import {
  apply,
  command,
  space,
  visible,
  type Space,
  type Command,
} from "./domain";
import { me, sample } from "./demo";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const misconfigured = !!url !== !!key;
export const supabase = url && key ? createClient(url, key) : null;
export type View =
  | "Board"
  | "Daftar"
  | "Kalender"
  | "Chat"
  | "Lampiran"
  | "Dashboard"
  | "Tugas saya"
  | "Inbox"
  | "Anggota";
export const useUI = create<{ view: View; setView: (v: View) => void }>(
  (set) => ({ view: "Board", setView: (view) => set({ view }) }),
);
export const localKey = "flowspace-v1";
function local(): Space[] {
  const raw = localStorage.getItem(localKey);
  if (raw) return JSON.parse(raw);
  const spaces = [sample()];
  localStorage.setItem(localKey, JSON.stringify(spaces));
  return spaces;
}
async function api(body?: unknown) {
  const token = (await supabase?.auth.getSession())?.data.session?.access_token;
  const res = await fetch("/api/space", {
    method: body ? "POST" : "GET",
    cache: "no-store",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw Error(data.error || "Terjadi kesalahan");
  return data;
}
export async function load(): Promise<Space[]> {
  return supabase ? api() : local().map((s) => visible(s, me.id));
}
export async function createSpace(name: string): Promise<string> {
  if (supabase) return (await api({ create: name })).id;
  const s = space(name, me);
  localStorage.setItem(localKey, JSON.stringify([...local(), s]));
  return s.id;
}
export async function execute(
  cmd: Command,
  bytes?: string,
  mime?: string,
): Promise<{ id: string; invite?: string }> {
  command.parse(cmd);
  if (supabase) return api({ ...cmd, bytes });
  if (["invite", "join"].includes(cmd.op.type))
    throw Error("Hubungkan Supabase untuk mengundang akun lain");
  const spaces = local();
  const idx = spaces.findIndex((s) => s.id === cmd.workspace);
  spaces[idx] = apply(spaces[idx], cmd, me, {
    file: bytes ? "data:" + mime + ";base64," + bytes : undefined,
  });
  localStorage.setItem(localKey, JSON.stringify(spaces));
  return { id: cmd.workspace };
}
export async function resolveAttachmentUrl(
  workspace: string,
  f: { id: string; path: string; name: string },
  inline = true,
): Promise<string> {
  if (!supabase) return f.path;
  return (await api({ workspace, download: f.id, inline })).url;
}
export async function download(
  workspace: string,
  f: { id: string; path: string; name: string },
) {
  const a = document.createElement("a");
  a.href = await resolveAttachmentUrl(workspace, f, false);
  a.download = f.name;
  a.click();
}
