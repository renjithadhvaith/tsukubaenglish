-- 🛡️ 0011 · Close the open door on public.radar_backups (Lovable security finding, 12 Nov 2026)
--
-- WHY. radar-backup.sql gave the table three rules that let everyone through:
--   select  using (true)      to anon, authenticated
--   insert  with check (true) to anon, authenticated
--   update  using (true)      to anon, authenticated
-- The file's comment says a row is only reachable with the exact 64-character key. That is not true.
-- The key is a filter the browser chooses to send (.eq('key', …)); row-level security never sees it, so
-- `select * from radar_backups` with the app's public anon key returns EVERY backup, and one update
-- statement can overwrite ANY of them. The anon key ships inside the published JavaScript, so anybody
-- who opens the site has it.
--
-- WHAT THIS DOES. The capability-key idea is kept — it just has to be enforced on the server. Nobody
-- reaches the table any more. Two functions take the key as an argument and touch that one row only:
--   radar_backup_get(key)                 → that row, or nothing
--   radar_backup_put(key, profile, data)  → writes that row, or nothing
-- A key must be 64 hex characters, so there is no listing, no guessing and no overwriting a stranger's row.
--
-- BEFORE YOU RUN IT. In the SQL editor:  select count(*) from public.radar_backups;
-- Write the number down. It must be the same afterwards.
--
-- AFTER YOU RUN IT. Upload the new src/arcade/games/radarCloud.ts in the same sitting: until it is in,
-- the Blunder Radar cloud buttons say the table cannot be reached. Nothing is lost — the rows stay put.
--
-- Running it twice is safe.

begin;

-- 1 · the table itself becomes unreachable: row-level security on, and no policy left standing
alter table public.radar_backups enable row level security;
drop policy if exists "radar_backups read by key" on public.radar_backups;
drop policy if exists "radar_backups write by key" on public.radar_backups;
drop policy if exists "radar_backups update by key" on public.radar_backups;
revoke all on table public.radar_backups from anon, authenticated;

-- 2 · read one backup, by its key
create or replace function public.radar_backup_get(p_key text)
returns table (data jsonb, updated_at timestamptz)
language sql
security definer
set search_path = public, pg_temp
as $$
  select b.data, b.updated_at
  from public.radar_backups b
  where p_key ~ '^[0-9a-f]{64}$' and b.key = p_key;
$$;

-- 3 · write one backup, by its key (insert the first time, replace after that)
create or replace function public.radar_backup_put(p_key text, p_profile text, p_data jsonb)
returns timestamptz
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  t timestamptz := now();
begin
  if p_key is null or p_key !~ '^[0-9a-f]{64}$' then
    raise exception 'A backup key must be 64 hex characters.' using errcode = '22023';
  end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' then
    raise exception 'A backup must be a JSON object.' using errcode = '22023';
  end if;
  if pg_column_size(p_data) > 4 * 1024 * 1024 then
    raise exception 'That backup is too big (over 4 MB).' using errcode = '22023';
  end if;
  insert into public.radar_backups (key, profile, data, updated_at)
  values (p_key, coalesce(nullif(btrim(p_profile), ''), 'teacher'), p_data, t)
  on conflict (key) do update
    set profile = excluded.profile, data = excluded.data, updated_at = excluded.updated_at;
  return t;
end;
$$;

-- 4 · only these two doors, and only these two
revoke all on function public.radar_backup_get(text) from public;
revoke all on function public.radar_backup_put(text, text, jsonb) from public;
grant execute on function public.radar_backup_get(text) to anon, authenticated;
grant execute on function public.radar_backup_put(text, text, jsonb) to anon, authenticated;

commit;

-- CHECK (run these after; the first must be 0 rows or an error, the rest must work):
--   select * from public.radar_backups;                      -- as anon in the app: permission denied / 0 rows
--   select * from public.radar_backup_get('<your 64-char key>');
--   select public.radar_backup_put('<your 64-char key>', 'teacher', '{"hello":"world"}'::jsonb);
--
-- UNDO (puts the open rules back exactly as radar-backup.sql had them):
--   drop function if exists public.radar_backup_get(text);
--   drop function if exists public.radar_backup_put(text, text, jsonb);
--   grant select, insert, update on table public.radar_backups to anon, authenticated;
--   create policy "radar_backups read by key"   on public.radar_backups for select to anon, authenticated using (true);
--   create policy "radar_backups write by key"  on public.radar_backups for insert to anon, authenticated with check (true);
--   create policy "radar_backups update by key" on public.radar_backups for update to anon, authenticated using (true) with check (true);
