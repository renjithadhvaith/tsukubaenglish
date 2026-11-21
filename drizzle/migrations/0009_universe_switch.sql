-- Learning Hub 0009: the 🌌 Tsukuba Learning Universe switch (21 Nov 2026). Run once in Supabase → SQL Editor. Safe to run again.
--   home#universe   enabled = true  → the Learning Universe card is for the teacher only (the start)
--                   enabled = false → everyone sees it (Teacher page → 🌌 Tsukuba Learning Universe → switch)
-- Like the section locks ("g5#fun"), the "#" in the id means the code is a long secret nobody knows:
-- students can never type it open, and teacher_update never changes its code. Only the on/off switch is used.

insert into public.locks (id, enabled, code_hash, is_default)
values ('home#universe', true, extensions.crypt(gen_random_uuid()::text || gen_random_uuid()::text, extensions.gen_salt('bf')), false)
on conflict (id) do nothing;
