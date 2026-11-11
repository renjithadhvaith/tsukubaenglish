-- 0009_student_seat.sql  (PROPOSED, not applied, not in the drizzle journal)
-- Goes with the tap sign-in (grade → class → number → PIN), audit finding C1.
-- Run it in the Supabase / Lovable Cloud SQL editor. Safe to run twice.
-- The app works without this file: it simply saves the student's row without the seat number.
-- With it, the Teacher statistics page can tell 12番 from 13番 even after a student picks a nickname.

-- 1. The student's seat number (出席番号). The grade and class are already in students.class_name.
alter table public.students add column if not exists seat integer;
comment on column public.students.seat is 'Attendance number (出席番号). Set when the student first signs in by tapping. The nickname is decoration; this and class_name are who the student is.';

-- 2. Let a student delete their own progress ("Delete my progress" on the Account page).
--    Today only the teacher can delete rows, so a student cannot remove their own data.
drop policy if exists "students own delete" on public.students;
create policy "students own delete" on public.students for delete using (auth.uid() = user_id);

drop policy if exists "attempts own delete" on public.attempts;
create policy "attempts own delete" on public.attempts for delete using (auth.uid() = user_id);

drop policy if exists "answers own delete" on public.answers;
create policy "answers own delete" on public.answers for delete using (auth.uid() = user_id);

-- Rollback
--   alter table public.students drop column if exists seat;
--   drop policy if exists "students own delete" on public.students;
--   drop policy if exists "attempts own delete" on public.attempts;
--   drop policy if exists "answers own delete" on public.answers;
