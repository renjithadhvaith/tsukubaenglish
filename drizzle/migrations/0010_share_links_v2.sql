-- Learning Hub 0010: 🔗 share links v2 (Dec 2026) — for sharing ONE game with other teachers too.
--  • longer times: 5 minutes up to 120 days (1 day, 1 week, end of term …), not only 4 hours
--  • a name for each link ("Tanaka-sensei, Higashi ES") so the teacher knows who has it
--  • an open count: how many tablets typed the password (+ when it was last opened)
--  • the teacher's list shows every link that is still open, plus links that ended in the last 7 days
-- Run after 0007_share_links.sql. Safe to run more than once. Old app versions keep working
-- (share_create's new p_label has a default, so a call without it still matches).

alter table public.share_links add column if not exists label text not null default '';
alter table public.share_links add column if not exists opens integer not null default 0;
alter table public.share_links add column if not exists last_open timestamptz;

drop function if exists public.share_create(text, text, text, text, text, integer);
create or replace function public.share_create(p_grade text, p_unit text, p_game text, p_title text, p_code text, p_minutes integer, p_label text default '')
returns text
language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  abc constant text := 'abcdefghjkmnpqrstuvwxyz23456789';
  v_id text; v_code text := lower(btrim(coalesce(p_code, ''))); b bytea; i integer;
begin
  if not public.is_owner() then raise exception 'Only the teacher can make share links.'; end if;
  if length(v_code) < 4 or length(v_code) > 24 then raise exception 'The password must be 4 to 24 characters.'; end if;
  if coalesce(p_minutes, 0) < 5 or p_minutes > 172800 then raise exception 'Choose 5 minutes to 120 days.'; end if;
  if coalesce(p_grade, '') !~ '^g[3-9]$' or length(coalesce(p_unit, '')) = 0 or length(p_unit) > 20
     or length(coalesce(p_game, '')) = 0 or length(p_game) > 40 then raise exception 'Unknown game.'; end if;
  delete from public.share_links x where x.open_until < now() - interval '30 days';
  delete from public.share_tries x where x.updated_at < now() - interval '3 days';
  loop
    b := extensions.gen_random_bytes(10); v_id := '';
    for i in 0..9 loop v_id := v_id || substr(abc, 1 + (get_byte(b, i) % length(abc)), 1); end loop;
    exit when not exists (select 1 from public.share_links x where x.id = v_id);
  end loop;
  insert into public.share_links (id, grade, unit, game, title, label, code_hash, open_until)
    values (v_id, p_grade, p_unit, p_game, left(coalesce(p_title, ''), 80), left(btrim(coalesce(p_label, '')), 60),
            extensions.crypt(v_code, extensions.gen_salt('bf')), now() + make_interval(mins => p_minutes));
  return v_id;
end $$;

drop function if exists public.share_list();
create or replace function public.share_list()
returns table(id text, grade text, unit text, game text, title text, open_until timestamptz, closed boolean, created_at timestamptz,
              label text, opens integer, last_open timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_owner() then raise exception 'Only the teacher can see share links.'; end if;
  return query select x.id, x.grade, x.unit, x.game, x.title, x.open_until, x.closed, x.created_at, x.label, x.opens, x.last_open
    from public.share_links x
    where (not x.closed and x.open_until > now()) or x.open_until > now() - interval '7 days'
    order by x.created_at desc limit 100;
end $$;

/* the open count: share_open adds 1 when a password is right (each tablet types it once per visit) */
create or replace function public.share_count_open(p_id text)
returns void
language sql volatile security definer set search_path = public as $$
  update public.share_links x set opens = x.opens + 1, last_open = now() where x.id = p_id;
$$;
revoke execute on function public.share_count_open(text) from public, anon, authenticated;

create or replace function public.share_open(p_id text, p_code text, p_device text)
returns table(status text, grade text, unit text, game text, title text, open_until timestamptz, wait_until timestamptz, tries_left integer)
language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  l public.share_links%rowtype; t public.share_tries%rowtype;
  dev text := left(coalesce(p_device, ''), 64);
begin
  if length(dev) < 8 then dev := 'no-device'; end if;
  select * into l from public.share_links x where x.id = p_id;
  if not found then return query select 'missing'::text, null::text, null::text, null::text, null::text, null::timestamptz, null::timestamptz, 0; return; end if;
  if l.closed then return query select 'closed'::text, l.grade, l.unit, l.game, l.title, l.open_until, null::timestamptz, 0; return; end if;
  if l.open_until <= now() then return query select 'expired'::text, l.grade, l.unit, l.game, l.title, l.open_until, null::timestamptz, 0; return; end if;
  if l.flood_until is not null and l.flood_until > now() then
    return query select 'wait'::text, null::text, null::text, null::text, null::text, null::timestamptz, l.flood_until, 0; return;
  end if;
  select * into t from public.share_tries x where x.link_id = l.id and x.device = dev;
  if found and t.wait_until is not null and t.wait_until > now() then
    return query select 'wait'::text, null::text, null::text, null::text, null::text, null::timestamptz, t.wait_until, 0; return;
  end if;

  if l.code_hash = extensions.crypt(lower(btrim(coalesce(p_code, ''))), l.code_hash) then
    delete from public.share_tries x where x.link_id = l.id and x.device = dev;
    perform public.share_count_open(l.id);
    return query select 'ok'::text, l.grade, l.unit, l.game, l.title, l.open_until, null::timestamptz, 5; return;
  end if;

  insert into public.share_tries as x (link_id, device, fails, stage, wait_until, updated_at)
    values (l.id, dev, 1, 0, null, now())
  on conflict on constraint share_tries_pkey do update set
    fails = x.fails + 1, updated_at = now(),
    wait_until = case when x.wait_until is not null and x.wait_until <= now() then null else x.wait_until end
  returning * into t;
  if t.fails >= 5 then
    update public.share_tries x set fails = 0, stage = x.stage + 1,
      wait_until = now() + case when x.stage = 0 then interval '10 minutes' else interval '30 minutes' end
    where x.link_id = l.id and x.device = dev returning * into t;
  end if;
  update public.share_links x set
    flood_fails = case when x.flood_start < now() - interval '10 minutes' then 1 else x.flood_fails + 1 end,
    flood_start = case when x.flood_start < now() - interval '10 minutes' then now() else x.flood_start end
  where x.id = l.id returning * into l;
  if l.flood_fails >= 60 then
    update public.share_links x set flood_until = now() + interval '10 minutes', flood_fails = 0, flood_start = now() where x.id = l.id;
    return query select 'wait'::text, null::text, null::text, null::text, null::text, null::timestamptz, now() + interval '10 minutes', 0; return;
  end if;
  return query select case when t.wait_until is not null then 'wait' else 'wrong' end::text, null::text, null::text, null::text, null::text,
    null::timestamptz, t.wait_until, case when t.wait_until is not null then 0 else 5 - t.fails end;
end $$;

revoke execute on function public.share_create(text, text, text, text, text, integer, text) from public, anon;
revoke execute on function public.share_list() from public, anon;
grant execute on function public.share_create(text, text, text, text, text, integer, text) to authenticated;
grant execute on function public.share_list() to authenticated;
grant execute on function public.share_open(text, text, text) to anon, authenticated;
