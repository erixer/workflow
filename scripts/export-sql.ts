import { writeFileSync } from "node:fs";
import { fixtures, users, assetKey } from "./fixture";
const spaces = fixtures(
  users.map((_, i) => "__USER" + i + "__"),
  (n) => "__DAY" + n + "__",
  (n) => "__TIME" + n + "__",
  -9999999999,
  "__HASH__",
  true,
);
const data = JSON.stringify(spaces, null, 2);
const days = [
  ...new Set([...data.matchAll(/__DAY(-?\d+)__/g)].map((m) => m[1])),
];
const times = [
  ...new Set([...data.matchAll(/__TIME(-?\d+)__/g)].map((m) => m[1])),
];
const sql = [
  "-- FlowSpace v1. Run after migration and creation of the eight confirmed Auth accounts.",
  "-- Edit only this email list to map existing test users. Never run against production.",
  "begin;",
  "do $seed$",
  "declare",
  " emails text[] := array[" +
    users.map((u) => "'" + u.email + "'").join(", ") +
    "];",
  " user_id uuid; seen uuid[] := array[]::uuid[]; item jsonb; n integer;",
  " stamp timestamptz := now();",
  " content text := $data$" + data + "$data$;",
  "begin",
  " if not exists(select 1 from auth.users) then raise notice 'Seed skipped. Create test accounts first or run npm run db:seed.'; return; end if;",
  " for n in 1..8 loop",
  "  select id into strict user_id from auth.users where lower(email)=lower(emails[n]) and email_confirmed_at is not null;",
  "  if user_id=any(seen) then raise exception 'Akun ganda'; end if;",
  "  seen := array_append(seen,user_id);",
  "  content := replace(content,'__USER'||(n-1)||'__',user_id::text);",
  " end loop;",
  " foreach n in array array[" + days.join(",") + "] loop",
  "  content := replace(content,'__DAY'||n||'__',to_char((stamp at time zone 'Asia/Jakarta')::date+n,'YYYY-MM-DD'));",
  " end loop;",
  " foreach n in array array[" + times.join(",") + "] loop",
  "  content := replace(content,'__TIME'||n||'__',to_char((stamp at time zone 'UTC')+n*interval '1 minute','YYYY-MM-DD\"T\"HH24:MI:SS.MS\"Z\"'));",
  " end loop;",
  " for item in select value from jsonb_array_elements(content::jsonb) loop",
  "  item := jsonb_set(item,'{invites}','[]'::jsonb);",
  "  if item->>'id'='" +
    spaces[0].id +
    "' and not exists(select 1 from storage.objects where bucket_id='flowspace' and name='" +
    assetKey +
    "') then",
  "   item := jsonb_set(item,'{projects,0,tasks,3,files}','[]'::jsonb);",
  "  end if;",
  "  insert into public.fs_spaces(id,version,data) values ((item->>'id')::uuid,0,item) on conflict (id) do nothing;",
  " end loop;",
  "end $seed$;",
  "commit;",
  "-- SQL-only setup: issue the invitation from Anggota in the app.",
  "",
].join("\n");
writeFileSync("supabase/seed.sql", sql);
