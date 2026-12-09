-- Learning Hub 0011: 🎟️ Friend pass (9 Dec 2026) — share the WHOLE Learning Hub with a friend for a week, a month or a year.
--  • the teacher makes a pass (a name + how long); the link is <site>/#/pass/<id>
--  • a device that opens the link gets every grade and unit open until the pass ends; teacher settings stay hidden there
--  • ⛔ Close now ends it on every device (the app checks again when it starts and every hour)
--  • an open count, like the share links
-- Safe to run more than once.

create table if not exists public.app_passes (
  id text primary key,
  label text not null default '',
  open_until timestamptz not null,
  closed boolean not null default false,
  created_at timestamptz not null default now(),
  opens integer not null default 0,
  last_open timestamptz
);
alter table public.app_passes enable row level security; -- no direct access: only the functions below

create or replace function public.pass_create(p_label text, p_days integer)
returns text
language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  abc constant text := 'abcdefghjkmnpqrstuvwxyz23456789';
  v_id text; b bytea; i integer;
begin
  if not public.is_owner() then raise exception 'Only the teacher can make a friend pass.'; end if;
  if coalesce(p_days, 0) < 1 or p_days > 400 then raise exception 'Choose 1 to 400 days.'; end if;
  delete from public.app_passes x where x.open_until < now() - interval '60 days';
  loop
    b := extensions.gen_random_bytes(12); v_id := '';
    for i in 0..11 loop v_id := v_id || substr(abc, 1 + (get_byte(b, i) % length(abc)), 1); end loop;
    exit when not exists (select 1 from public.app_passes x where x.id = v_id);
  end loop;
  insert into public.app_passes (id, label, open_until) values (v_id, left(btrim(coalesce(p_label, '')), 60), now() + make_interval(days => p_days));
  return v_id;
end $$;

create or replace function public.pass_list()
returns table(id text, label text, open_until timestamptz, closed boolean, created_at timestamptz, opens integer, last_open timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_owner() then raise exception 'Only the teacher can see friend passes.'; end if;
  return query select x.id, x.label, x.open_until, x.closed, x.created_at, x.opens, x.last_open from public.app_passes x
    where (not x.closed and x.open_until > now()) or x.open_until > now() - interval '7 days' order by x.created_at desc limit 100;
end $$;

create or replace function public.pass_close(p_id text)
returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  if not public.is_owner() then raise exception 'Only the teacher can close a friend pass.'; end if;
  update public.app_passes x set closed = true where x.id = p_id;
end $$;

-- anyone with the link: is this pass still good? p_first = true when the device opens the link (counts one open)
create or replace function public.pass_check(p_id text, p_first boolean default false)
returns table(status text, label text, open_until timestamptz)
language plpgsql volatile security definer set search_path = public as $$
declare p public.app_passes%rowtype;
begin
  select * into p from public.app_passes x where x.id = left(coalesce(p_id, ''), 20);
  if not found then return query select 'missing'::text, null::text, null::timestamptz; return; end if;
  if p.closed then return query select 'closed'::text, p.label, p.open_until; return; end if;
  if p.open_until <= now() then return query select 'expired'::text, p.label, p.open_until; return; end if;
  if p_first then update public.app_passes x set opens = x.opens + 1, last_open = now() where x.id = p.id; end if;
  return query select 'ok'::text, p.label, p.open_until;
end $$;

revoke execute on function public.pass_create(text, integer) from public, anon;
revoke execute on function public.pass_list() from public, anon;
revoke execute on function public.pass_close(text) from public, anon;
grant execute on function public.pass_create(text, integer) to authenticated;
grant execute on function public.pass_list() to authenticated;
grant execute on function public.pass_close(text) to authenticated;
grant execute on function public.pass_check(text, boolean) to anon, authenticated;
