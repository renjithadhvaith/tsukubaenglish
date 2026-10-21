-- Unit Arcade: student accounts and results. Run once (after the locks SQL).
create table if not exists public.students (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 30),
  class_name text not null default '',
  grade integer,
  created_at timestamptz not null default now()
);
create table if not exists public.attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  grade text not null default '', unit text not null default '', game text not null default '',
  score integer not null, total integer not null, stars integer not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.answers (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  grade text not null default '', unit text not null default '', game text not null default '',
  word text not null, correct boolean not null,
  created_at timestamptz not null default now()
);
create index if not exists attempts_created_idx on public.attempts (created_at);
create index if not exists attempts_user_idx on public.attempts (user_id);
create index if not exists answers_created_idx on public.answers (created_at);
create index if not exists answers_user_idx on public.answers (user_id);

alter table public.students enable row level security;
alter table public.attempts enable row level security;
alter table public.answers enable row level security;

-- Students: manage only their own rows. Teacher (owner): read and delete everything.
create policy "students own select" on public.students for select using (auth.uid() = user_id or public.is_owner());
create policy "students own insert" on public.students for insert with check (auth.uid() = user_id);
create policy "students own update" on public.students for update using (auth.uid() = user_id);
create policy "teacher delete students" on public.students for delete using (public.is_owner());

create policy "attempts own select" on public.attempts for select using (auth.uid() = user_id or public.is_owner());
create policy "attempts own insert" on public.attempts for insert with check (auth.uid() = user_id);
create policy "teacher delete attempts" on public.attempts for delete using (public.is_owner());

create policy "answers own select" on public.answers for select using (auth.uid() = user_id or public.is_owner());
create policy "answers own insert" on public.answers for insert with check (auth.uid() = user_id);
create policy "teacher delete answers" on public.answers for delete using (public.is_owner());

grant select, insert, update on public.students to authenticated;
grant select, insert on public.attempts to authenticated;
grant select, insert on public.answers to authenticated;
grant delete on public.students, public.attempts, public.answers to authenticated;