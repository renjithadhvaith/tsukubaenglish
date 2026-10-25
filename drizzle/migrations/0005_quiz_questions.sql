-- Learning Hub 0005: quiz questions the teacher adds in the app (🔑 Teacher → 🧠 Quiz questions).
-- Everyone can read them (students' tablets need them for the games); only the teacher account can add,
-- change or remove them. kind 'hide' rows hide one built-in question. Safe to run more than once.

create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'q' check (kind in ('q', 'hide')),
  grade text not null check (grade in ('g3', 'g4', 'g5', 'g6', 'g7', 'g8', 'g9')),
  unit text not null default '' check (length(unit) <= 20),
  question text not null check (length(question) between 1 and 300),
  ja text not null default '' check (length(ja) <= 300),
  answer text not null default '' check (length(answer) <= 120),
  wrong text[] not null default '{}' check (coalesce(array_length(wrong, 1), 0) <= 3),
  pic text not null default '' check (length(pic) <= 32),
  created_at timestamptz not null default now()
);
create index if not exists quiz_questions_grade_idx on public.quiz_questions (grade);

alter table public.quiz_questions enable row level security;

drop policy if exists "everyone reads quiz questions" on public.quiz_questions;
create policy "everyone reads quiz questions" on public.quiz_questions for select using (true);

drop policy if exists "teacher adds quiz questions" on public.quiz_questions;
create policy "teacher adds quiz questions" on public.quiz_questions for insert with check (public.is_owner());

drop policy if exists "teacher changes quiz questions" on public.quiz_questions;
create policy "teacher changes quiz questions" on public.quiz_questions for update using (public.is_owner()) with check (public.is_owner());

drop policy if exists "teacher removes quiz questions" on public.quiz_questions;
create policy "teacher removes quiz questions" on public.quiz_questions for delete using (public.is_owner());

grant select on public.quiz_questions to anon, authenticated;
grant insert, update, delete on public.quiz_questions to authenticated;
