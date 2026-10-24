-- Unit Arcade 0004: section (tab) locks + 6-digit codes on the server.
-- It also contains everything from 0003 (wrong-password lockout + JHS locks), so it works
-- whether 0003 was run or not. Safe to run more than once.


create table if not exists public.lock_tries (
  lock_id text not null,
  device text not null,
  fails integer not null default 0,
  stage integer not null default 0,
  wait_until timestamptz,
  updated_at timestamptz not null default now(),
  primary key (lock_id, device)
);
create table if not exists public.lock_flood (
  lock_id text primary key,
  window_start timestamptz not null default now(),
  fails integer not null default 0,
  wait_until timestamptz
);
alter table public.lock_tries enable row level security;
alter table public.lock_flood enable row level security;
-- No policies on purpose: only the functions below touch these tables.

create or replace function public.verify_try(lock_id text, code text, device text)
returns table(ok boolean, version integer, wait_until timestamptz, tries_left integer)
language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  l public.locks%rowtype; t public.lock_tries%rowtype; f public.lock_flood%rowtype;
  dev text := left(coalesce(device, ''), 64); good boolean;
begin
  if length(dev) < 8 then dev := 'no-device'; end if;
  select * into l from public.locks x where x.id = verify_try.lock_id;
  if not found then return query select false, 1, null::timestamptz, 5; return; end if;

  delete from public.lock_tries x where x.updated_at < now() - interval '3 days' and (x.wait_until is null or x.wait_until < now());

  select * into f from public.lock_flood x where x.lock_id = l.id;
  if found and f.wait_until is not null and f.wait_until > now() then
    return query select false, l.version, f.wait_until, 0; return;
  end if;
  select * into t from public.lock_tries x where x.lock_id = l.id and x.device = dev;
  if found and t.wait_until is not null and t.wait_until > now() then
    return query select false, l.version, t.wait_until, 0; return;
  end if;

  good := l.code_hash = extensions.crypt(coalesce(code, ''), l.code_hash);
  if good then
    delete from public.lock_tries x where x.lock_id = l.id and x.device = dev;
    return query select true, l.version, null::timestamptz, 5; return;
  end if;

  -- wrong code: count it for this device
  insert into public.lock_tries as x (lock_id, device, fails, stage, wait_until, updated_at)
    values (l.id, dev, 1, 0, null, now())
  on conflict on constraint lock_tries_pkey do update set
    fails = x.fails + 1, updated_at = now(),
    wait_until = case when x.wait_until is not null and x.wait_until <= now() then null else x.wait_until end
  returning * into t;
  if t.fails >= 5 then
    update public.lock_tries x set fails = 0, stage = x.stage + 1,
      wait_until = now() + case when x.stage = 0 then interval '30 minutes' else interval '24 hours' end
    where x.lock_id = l.id and x.device = dev returning * into t;
  end if;

  -- and for the whole lock (flood guard)
  insert into public.lock_flood as y (lock_id, window_start, fails) values (l.id, now(), 1)
  on conflict on constraint lock_flood_pkey do update set
    fails = case when y.window_start < now() - interval '10 minutes' then 1 else y.fails + 1 end,
    window_start = case when y.window_start < now() - interval '10 minutes' then now() else y.window_start end
  returning * into f;
  if f.fails >= 40 then
    update public.lock_flood y set wait_until = now() + interval '10 minutes', fails = 0, window_start = now() where y.lock_id = l.id;
    return query select false, l.version, now() + interval '10 minutes', 0; return;
  end if;

  return query select false, l.version, t.wait_until, case when t.wait_until is not null then 0 else 5 - t.fails end;
end $$;

create or replace function public.teacher_clear_tries(lock_ids text[])
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_owner() then raise exception 'Only the teacher can do this.'; end if;
  delete from public.lock_tries where lock_id = any(lock_ids) or exists (select 1 from unnest(lock_ids) g where lock_tries.lock_id like g || '/%');
  delete from public.lock_flood where lock_id = any(lock_ids) or exists (select 1 from unnest(lock_ids) g where lock_flood.lock_id like g || '/%');
end $$;

revoke all on function public.verify_try(text, text, text) from public;
revoke all on function public.teacher_clear_tries(text[]) from public;
grant execute on function public.verify_try(text, text, text) to anon, authenticated;
grant execute on function public.teacher_clear_tries(text[]) to authenticated;
-- The old check has no try limit, so nobody may call it directly any more.
revoke execute on function public.verify_code(text, text) from public, anon, authenticated;

-- JHS locks (same as 0002; does nothing if they already exist).
insert into public.locks(id) values
  ('g7'),
  ('g7/u0'),
  ('g7/u1'),
  ('g7/u2'),
  ('g7/u3'),
  ('g7/u4'),
  ('g7/u5'),
  ('g7/u6'),
  ('g7/u7'),
  ('g7/u8'),
  ('g7/u9'),
  ('g7/u10'),
  ('g7/mix'),
  ('g8'),
  ('g8/u0'),
  ('g8/u1'),
  ('g8/u2'),
  ('g8/u3'),
  ('g8/u4'),
  ('g8/u5'),
  ('g8/u6'),
  ('g8/u7'),
  ('g8/mix'),
  ('g9'),
  ('g9/u1'),
  ('g9/u2'),
  ('g9/u3'),
  ('g9/u4'),
  ('g9/u5'),
  ('g9/u6'),
  ('g9/mix')
on conflict (id) do nothing;

-- Codes are 6 numbers from now on (the app already asks for 6).
create or replace function public.teacher_update(
  lock_ids text[], new_code text default null, new_enabled boolean default null,
  open_minutes integer default null, relock boolean default false)
returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.is_owner() then raise exception 'Only the teacher can change locks.'; end if;
  if new_code is not null and new_code !~ '^[0-9]{6}$' then
    raise exception 'The code must be 6 numbers.';
  end if;
  update public.locks set
    code_hash  = case when new_code is not null then extensions.crypt(new_code, extensions.gen_salt('bf')) else code_hash end,
    is_default = case when new_code is not null then false else is_default end,
    enabled    = coalesce(new_enabled, enabled),
    open_until = case when open_minutes is not null then now() + make_interval(mins => open_minutes)
                      when relock then null else open_until end,
    version    = version + case when new_code is not null or relock then 1 else 0 end,
    updated_at = now()
  where id = any(lock_ids)
    and (new_code is null or position('#' in id) = 0); -- section locks keep their secret code
end $$;
revoke all on function public.teacher_update(text[], text, boolean, integer, boolean) from public;
grant execute on function public.teacher_update(text[], text, boolean, integer, boolean) to authenticated;

-- Section locks: one per grade per tab, e.g. 'g5#fun'. They start OPEN (enabled = false), so
-- nothing changes until the teacher uses "Sections". Their code is a long secret nobody knows,
-- so students can never type them open.
insert into public.locks (id, enabled, code_hash, is_default)
select g || '#' || t, false, extensions.crypt(gen_random_uuid()::text || gen_random_uuid()::text, extensions.gen_salt('bf')), false
from unnest(array['g3','g4','g5','g6','g7','g8','g9']) as g,
     unnest(array['warmup','listen','sounds','speak','readwrite','sentences','think','team','activities','fun']) as t
on conflict (id) do nothing;
