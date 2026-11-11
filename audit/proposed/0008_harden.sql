-- 0008_harden.sql  (PROPOSED, not applied, not in the drizzle journal)
-- Run in the Supabase / Lovable Cloud SQL editor only after reading audit/03-needs-my-approval.md.
-- Safe to run twice.

-- 1. B4: nobody can make themselves the teacher any more.
--    Run ONLY if  select count(*) from public.owners;  gives 1 (your account).
revoke execute on function public.claim_owner() from authenticated, anon, public;

-- 2. C3: locks that still have the first code (0000) get a random code nobody knows.
--    They stay locked for students until you set a real 6-digit code in Teacher > Master switch.
--    "Open for N minutes" and switching a lock off still work.
update public.locks
   set code_hash = extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')),
       is_default = false,
       version = version + 1
 where is_default;

-- Rollback
--   1: grant execute on function public.claim_owner() to authenticated;
--   2: cannot be undone as such; set the codes you want in Teacher > Master switch
--      (or, to get 0000 back on one lock:
--       update public.locks set code_hash = extensions.crypt('0000', extensions.gen_salt('bf')), is_default = true where id = 'g4';)
