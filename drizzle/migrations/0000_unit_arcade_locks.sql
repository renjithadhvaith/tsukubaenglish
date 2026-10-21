-- Unit Arcade: teacher locks. Run once.
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.owners (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.locks (
  id text primary key,
  enabled boolean not null default true,
  code_hash text not null default extensions.crypt('0000', extensions.gen_salt('bf')),
  is_default boolean not null default true,
  version integer not null default 1,
  open_until timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.owners enable row level security;
alter table public.locks enable row level security;
-- No table policies on purpose: nobody reads or writes these tables directly.
-- Everything goes through the functions below.

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.owners where user_id = auth.uid());
$$;

create or replace function public.has_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.owners);
$$;

create or replace function public.claim_owner() returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return false; end if;
  if exists(select 1 from public.owners) then
    return exists(select 1 from public.owners where user_id = auth.uid());
  end if;
  insert into public.owners(user_id) values (auth.uid());
  return true;
end $$;

create or replace function public.lock_status()
returns table(id text, enabled boolean, version integer, open_until timestamptz, is_default boolean)
language sql stable security definer set search_path = public as $$
  select l.id, l.enabled, l.version, l.open_until, l.is_default from public.locks l;
$$;

create or replace function public.verify_code(lock_id text, code text)
returns table(ok boolean, version integer)
language sql stable security definer set search_path = public, extensions as $$
  select (l.code_hash = extensions.crypt(code, l.code_hash)) as ok, l.version
  from public.locks l where l.id = lock_id;
$$;

create or replace function public.teacher_update(
  lock_ids text[], new_code text default null, new_enabled boolean default null,
  open_minutes integer default null, relock boolean default false)
returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.is_owner() then raise exception 'Only the teacher can change locks.'; end if;
  if new_code is not null and new_code !~ '^[0-9]{4,6}$' then
    raise exception 'The code must be 4 to 6 numbers.';
  end if;
  update public.locks set
    code_hash  = case when new_code is not null then extensions.crypt(new_code, extensions.gen_salt('bf')) else code_hash end,
    is_default = case when new_code is not null then new_code = '0000' else is_default end,
    enabled    = coalesce(new_enabled, enabled),
    open_until = case when open_minutes is not null then now() + make_interval(mins => open_minutes)
                      when relock then null else open_until end,
    version    = version + case when new_code is not null or relock then 1 else 0 end,
    updated_at = now()
  where id = any(lock_ids);
end $$;

revoke all on function public.teacher_update(text[], text, boolean, integer, boolean) from public;
grant execute on function public.lock_status() to anon, authenticated;
grant execute on function public.verify_code(text, text) to anon, authenticated;
grant execute on function public.has_owner() to anon, authenticated;
grant execute on function public.is_owner() to anon, authenticated;
grant execute on function public.claim_owner() to authenticated;
grant execute on function public.teacher_update(text[], text, boolean, integer, boolean) to authenticated;

-- One lock for every grade and every unit. All start with the code 0000.
insert into public.locks(id) values
  ('g3'),
  ('g3/u1'),
  ('g3/u2'),
  ('g3/u3'),
  ('g3/u4'),
  ('g3/u5'),
  ('g3/u6'),
  ('g3/u7'),
  ('g3/u8'),
  ('g3/u9'),
  ('g3/mix'),
  ('g4'),
  ('g4/u1'),
  ('g4/u2'),
  ('g4/u3'),
  ('g4/u4'),
  ('g4/u5'),
  ('g4/u6'),
  ('g4/u7'),
  ('g4/u8'),
  ('g4/u9'),
  ('g4/mix'),
  ('g5'),
  ('g5/talk'),
  ('g5/u1'),
  ('g5/u2'),
  ('g5/u3'),
  ('g5/u4'),
  ('g5/u5'),
  ('g5/u6'),
  ('g5/u7'),
  ('g5/u8'),
  ('g5/mix'),
  ('g6'),
  ('g6/u0'),
  ('g6/talk'),
  ('g6/u1'),
  ('g6/u2'),
  ('g6/u3'),
  ('g6/u4'),
  ('g6/u5'),
  ('g6/u6'),
  ('g6/u7'),
  ('g6/u8'),
  ('g6/u9')
on conflict (id) do nothing;