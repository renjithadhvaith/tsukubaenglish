-- Applied 18 Dec 2026 as "revoke_truncate_public" (Renjith approved): anon and authenticated had TRUNCATE on 16 public tables
-- (Supabase default grants). TRUNCATE skips row-level security, so it is taken away, now and for future tables.
revoke truncate on all tables in schema public from anon, authenticated;
alter default privileges for role postgres in schema public revoke truncate on tables from anon, authenticated;
