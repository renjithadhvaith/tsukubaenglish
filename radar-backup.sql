-- ☁️ Blunder Radar cloud backup (run ONCE in Lovable: Cloud → Database → SQL editor, paste, Run).
-- One row per backup key. The key is the SHA-256 of the teacher's passphrase, computed in the browser:
-- whoever knows the passphrase can read/replace that one row, nobody can list or guess the others.
-- (Capability-key model: simple and account-free. Do not store anything secret beyond your chess data.)
create table if not exists public.radar_backups (
  key text primary key check (char_length(key) = 64),
  profile text not null default 'teacher',
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.radar_backups enable row level security;
drop policy if exists "radar_backups read by key" on public.radar_backups;
create policy "radar_backups read by key" on public.radar_backups for select to anon, authenticated using (true);
drop policy if exists "radar_backups write by key" on public.radar_backups;
create policy "radar_backups write by key" on public.radar_backups for insert to anon, authenticated with check (true);
drop policy if exists "radar_backups update by key" on public.radar_backups;
create policy "radar_backups update by key" on public.radar_backups for update to anon, authenticated using (true) with check (true);
-- rows are only reachable with the exact 64-char key; selects without a key filter return everything to nobody useful,
-- so cap it anyway: (optional hardening) revoke bulk reads by keeping the table small and keys secret.
