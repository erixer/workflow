begin;
create table public.fs_spaces (
 id uuid primary key,
 version integer not null default 0,
 data jsonb not null,
 constraint valid_space check ((data->>'id')::uuid=id and (data->>'version')::integer=version and octet_length(data::text)<=4194304)
);
alter table public.fs_spaces enable row level security;
revoke all on public.fs_spaces from public, anon, authenticated;
grant select, insert, update on public.fs_spaces to service_role;
create table public.fs_signals (
 id uuid not null references public.fs_spaces(id) on delete cascade,
 version integer not null,
 reader uuid not null, primary key(id,reader)
);
alter table public.fs_signals enable row level security;
revoke all on public.fs_signals from public, anon, authenticated;
grant select on public.fs_signals to authenticated;
create policy members_read on public.fs_signals for select to authenticated using ((select auth.uid())=reader);
create function public.fs_notify() returns trigger language plpgsql security definer set search_path='' as $$
begin
 delete from public.fs_signals where id=new.id and not ((new.data->'members') ? reader::text);
 insert into public.fs_signals(id,version,reader)
 select new.id,new.version,member_id::uuid from jsonb_object_keys(new.data->'members') as members(member_id)
 on conflict (id,reader) do update set version=excluded.version;
 return new;
end $$;
revoke execute on function public.fs_notify() from public,authenticated,anon;
create trigger emit_change after insert or update on public.fs_spaces for each row execute function public.fs_notify();
alter publication supabase_realtime add table public.fs_signals;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('flowspace','flowspace',false,2097152,array['image/jpeg','image/png','application/pdf']);
commit;
