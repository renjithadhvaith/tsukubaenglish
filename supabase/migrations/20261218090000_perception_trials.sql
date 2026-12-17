-- 🔬 Alphabet Perception Universe (18 Dec 2026, approved by Renjith). Applied to project evtzpttsqccfazdgwyhu with the
-- Supabase tools; kept here as the record. A listening experiment: which recording was played, which letter was tapped,
-- how fast. No names, no audio of students. Same protection as attempts/answers: a student adds only their own rows
-- (never while blocked) and reads only their own; the teacher (owner) reads and deletes. Students cannot change or
-- delete trials, so the data stays as recorded.
create table if not exists public.perception_sessions (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  phase text not null check (phase in ('baseline', 'teach', 'post', 'retention')),
  game text not null default 'rodetect' check (char_length(game) between 1 and 30),
  grade smallint check (grade between 1 and 12),
  klass smallint check (klass between 0 and 20),
  output text not null default 'unknown' check (output in ('speaker', 'headphones', 'unknown')),
  channel text not null default 'clean' check (channel in ('clean', 'radio', 'noise')),
  trials smallint not null check (trials between 1 and 200),
  prior_teach integer not null default 0 check (prior_teach >= 0),
  started_at timestamptz not null default now()
);
create table if not exists public.perception_trials (
  id bigint generated always as identity primary key,
  session uuid not null references public.perception_sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  phase text not null check (phase in ('baseline', 'teach', 'post', 'retention')),
  grade smallint check (grade between 1 and 12),
  klass smallint check (klass between 0 and 20),
  trial smallint not null check (trial between 0 and 199),
  stim text not null check (char_length(stim) between 1 and 60),
  source text not null check (source in ('kokoro', 'nh', 'teacher')),
  voice text not null check (char_length(voice) between 1 and 40),
  target text not null check (char_length(target) between 1 and 3),
  response text check (response is null or char_length(response) between 1 and 3),
  correct boolean not null,
  rt_onset integer check (rt_onset is null or rt_onset between -5000 and 120000),
  rt_offset integer check (rt_offset is null or rt_offset between -5000 and 120000),
  replays smallint not null default 0 check (replays between 0 and 20),
  output text not null default 'unknown' check (output in ('speaker', 'headphones', 'unknown')),
  channel text not null default 'clean' check (channel in ('clean', 'radio', 'noise')),
  attempt smallint not null default 1 check (attempt between 1 and 20),
  answer_pos smallint not null check (answer_pos between 0 and 9),
  scored boolean not null,
  prior_teach integer not null default 0 check (prior_teach >= 0),
  at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists perception_trials_user_idx on public.perception_trials (user_id);
create index if not exists perception_trials_session_idx on public.perception_trials (session);
create index if not exists perception_trials_phase_at_idx on public.perception_trials (phase, at);
create index if not exists perception_sessions_user_idx on public.perception_sessions (user_id);

alter table public.perception_sessions enable row level security;
alter table public.perception_trials enable row level security;

create policy "perception sessions own select" on public.perception_sessions for select using ((select auth.uid()) = user_id or public.is_owner());
create policy "perception sessions own insert" on public.perception_sessions for insert with check ((select auth.uid()) = user_id and not public.is_blocked((select auth.uid())));
create policy "teacher delete perception sessions" on public.perception_sessions for delete using (public.is_owner());

create policy "perception trials own select" on public.perception_trials for select using ((select auth.uid()) = user_id or public.is_owner());
create policy "perception trials own insert" on public.perception_trials for insert with check (
  (select auth.uid()) = user_id and not public.is_blocked((select auth.uid()))
  and exists (select 1 from public.perception_sessions s where s.id = perception_trials.session and s.user_id = (select auth.uid()))
);
create policy "teacher delete perception trials" on public.perception_trials for delete using (public.is_owner());

revoke all on public.perception_sessions, public.perception_trials from anon;
grant select, insert, delete on public.perception_sessions, public.perception_trials to authenticated;

-- Applied as "perception_trials_tighten_grants": Supabase's default grants also gave UPDATE / TRUNCATE / REFERENCES / TRIGGER.
revoke all on public.perception_sessions, public.perception_trials from authenticated;
grant select, insert, delete on public.perception_sessions, public.perception_trials to authenticated;
-- Applied as "perception_trials_unique_tap": a retry after a lost connection can never save the same tap twice.
create unique index if not exists perception_trials_session_trial_uq on public.perception_trials (session, trial);
