-- 0010_teacher_controls.sql  (PROPOSED, not applied, not in the drizzle journal)
-- What the teacher can do about a student who breaks the rules.
-- Run it AFTER 0009_student_seat.sql, in the Supabase / Lovable Cloud SQL editor. Safe to run twice.
--
-- Today the Teacher page can only delete a student's results, and the student signs straight back in.
-- A rude nickname cannot be changed by anyone but the student. This file adds:
--   * pause (block) an account: the student can sign in, but nothing they do is saved, and the app says so
--   * let the teacher change a nickname
--   * let the teacher clear a seat so a classmate who took the wrong number can start again
-- It does NOT delete the login itself: that needs the service-role key, which the browser must never hold.
-- See audit/03-needs-my-approval.md item 11 for the PIN reset, which does need an edge function.

-- ---------- who is paused ----------
create table if not exists public.student_blocks (
  user_id uuid primary key references auth.users(id) on delete cascade,
  reason text not null default '',
  created_at timestamptz not null default now()
);
alter table public.student_blocks enable row level security;

-- nobody reads or writes this table directly; the functions below do it
revoke all on public.student_blocks from anon, authenticated;

create or replace function public.is_blocked(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.student_blocks where user_id = uid);
$$;
grant execute on function public.is_blocked(uuid) to authenticated;

-- the app asks this about the student who is signed in, so it can show a clear message
create or replace function public.my_block() returns text
language sql stable security definer set search_path = public as $$
  select reason from public.student_blocks where user_id = auth.uid();
$$;
grant execute on function public.my_block() to anon, authenticated;

-- ---------- a paused student saves nothing ----------
-- The insert policies are replaced so they also check the pause. Everything else about them is unchanged.
drop policy if exists "students own insert" on public.students;
create policy "students own insert" on public.students for insert
  with check (auth.uid() = user_id and not public.is_blocked(auth.uid()));

drop policy if exists "attempts own insert" on public.attempts;
create policy "attempts own insert" on public.attempts for insert
  with check (auth.uid() = user_id and not public.is_blocked(auth.uid()));

drop policy if exists "answers own insert" on public.answers;
create policy "answers own insert" on public.answers for insert
  with check (auth.uid() = user_id and not public.is_blocked(auth.uid()));

-- a paused student cannot rename themselves either
drop policy if exists "students own update" on public.students;
create policy "students own update" on public.students for update
  using (auth.uid() = user_id and not public.is_blocked(auth.uid()));

-- ---------- what the teacher can do ----------
create or replace function public.teacher_block(target uuid, why text default '') returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_owner() then raise exception 'Only the teacher can pause an account.'; end if;
  if public.is_owner_user(target) then raise exception 'That is a teacher account.'; end if;
  insert into public.student_blocks(user_id, reason) values (target, coalesce(left(why, 200), ''))
    on conflict (user_id) do update set reason = excluded.reason, created_at = now();
end $$;

create or replace function public.teacher_unblock(target uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_owner() then raise exception 'Only the teacher can restart an account.'; end if;
  delete from public.student_blocks where user_id = target;
end $$;

-- is this user a teacher? (used above so a teacher cannot pause themselves)
create or replace function public.is_owner_user(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.owners where user_id = uid);
$$;

-- change a nickname (a rude one, or a child who cannot fix it themselves)
create or replace function public.teacher_set_nickname(target uuid, new_nick text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_owner() then raise exception 'Only the teacher can change a nickname.'; end if;
  if coalesce(trim(new_nick), '') = '' then raise exception 'A nickname cannot be empty.'; end if;
  update public.students set nickname = left(trim(new_nick), 30) where user_id = target;
end $$;

grant execute on function public.teacher_block(uuid, text), public.teacher_unblock(uuid),
  public.teacher_set_nickname(uuid, text), public.is_owner_user(uuid) to authenticated;

-- the teacher needs to see who is paused, in the Students tab
create or replace function public.blocked_list() returns table (user_id uuid, reason text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select b.user_id, b.reason, b.created_at from public.student_blocks b where public.is_owner();
$$;
grant execute on function public.blocked_list() to authenticated;

-- Rollback
--   drop function if exists public.blocked_list(), public.teacher_set_nickname(uuid,text),
--     public.teacher_unblock(uuid), public.teacher_block(uuid,text), public.my_block(),
--     public.is_blocked(uuid), public.is_owner_user(uuid);
--   drop table if exists public.student_blocks;
--   then re-create the four policies without the pause check, exactly as in
--   drizzle/migrations/0001_student_accounts_and_results.sql
