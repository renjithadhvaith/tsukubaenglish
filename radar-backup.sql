-- ☁️ Blunder Radar cloud backup (run ONCE in Lovable: Cloud → Database → SQL editor, paste, Run).
-- One row per backup key. The key is the SHA-256 of the teacher's passphrase, computed in the browser.
--
-- The key is checked by the DATABASE, not by the browser. Nobody can reach the table itself; the two
-- functions below take the key as an argument and touch that one row only, so whoever knows the
-- passphrase can read and replace their own backup, and nobody can list, guess or overwrite the others.
--
-- ⚠️ If you ran an OLDER version of this file (before 12 Nov 2026), it left three rules on the table that
-- let everyone through. Run audit/proposed/0011_radar_backup_rpc.sql once to close them; your rows stay.
--
-- (Capability-key model: simple and account-free. Do not store anything secret beyond your chess data.)
-- Running this file twice is safe.

create table if not exists public.radar_backups (
  key text primary key check (char_length(key) = 64),
  profile text not null default 'teacher',
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- nobody touches the table directly: row-level security on, and no policy at all
alter table public.radar_backups enable row level security;
drop policy if exists "radar_backups read by key" on public.radar_backups;
drop policy if exists "radar_backups write by key" on public.radar_backups;
drop policy if exists "radar_backups update by key" on public.radar_backups;
revoke all on table public.radar_backups from anon, authenticated;

-- read one backup, by its key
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

-- write one backup, by its key (insert the first time, replace after that)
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

revoke all on function public.radar_backup_get(text) from public;
revoke all on function public.radar_backup_put(text, text, jsonb) from public;
grant execute on function public.radar_backup_get(text) to anon, authenticated;
grant execute on function public.radar_backup_put(text, text, jsonb) to anon, authenticated;
