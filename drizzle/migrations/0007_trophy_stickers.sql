create table if not exists public.fun_scores (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  game text not null check (char_length(game) between 1 and 30),
  grade text not null check (char_length(grade) between 1 and 4),
  points integer not null check (points between 0 and 1000000),
  created_at timestamptz not null default now()
);
alter table public.fun_scores enable row level security;
drop policy if exists "fun_scores insert own" on public.fun_scores;
create policy "fun_scores insert own" on public.fun_scores for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "fun_scores read own or teacher" on public.fun_scores;
create policy "fun_scores read own or teacher" on public.fun_scores for select to authenticated using (user_id = auth.uid() or public.is_owner());
create index if not exists fun_scores_week_idx on public.fun_scores (game, grade, created_at desc);

create table if not exists public.trophy_stickers (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  game text not null, grade text not null, week text not null,
  place integer not null check (place between 1 and 3),
  points integer not null,
  created_at timestamptz not null default now(),
  unique (user_id, game, grade, week)
);
alter table public.trophy_stickers enable row level security;
drop policy if exists "trophies read own or teacher" on public.trophy_stickers;
create policy "trophies read own or teacher" on public.trophy_stickers for select to authenticated using (user_id = auth.uid() or public.is_owner());

create or replace function public.fun_top3(p_game text, p_grade text, p_since timestamptz)
returns table(place integer, nickname text, points integer, is_me boolean)
language sql stable security definer set search_path = public as $$
  select (row_number() over (order by b.best desc, b.first_at))::integer,
         coalesce(s.nickname, 'Player'), b.best, b.user_id = auth.uid()
  from (select f.user_id, max(f.points) as best, min(f.created_at) as first_at
        from public.fun_scores f
        where f.game = p_game and f.grade = p_grade and f.created_at >= p_since
        group by f.user_id) b
  left join public.students s on s.user_id = b.user_id
  order by b.best desc, b.first_at
  limit 3;
$$;

create or replace function public.claim_trophy(p_game text, p_grade text, p_since timestamptz, p_week text)
returns table(place integer, points integer, is_new boolean)
language plpgsql security definer set search_path = public as $$
declare v_place integer; v_points integer; v_old integer;
begin
  if auth.uid() is null or public.is_owner() then return; end if;
  if (select count(distinct f.user_id) from public.fun_scores f where f.game = p_game and f.grade = p_grade and f.created_at >= p_since) < 3 then return; end if;
  select t.place, t.points into v_place, v_points from public.fun_top3(p_game, p_grade, p_since) t where t.is_me limit 1;
  if v_place is null then return; end if;
  select ts.place into v_old from public.trophy_stickers ts
   where ts.user_id = auth.uid() and ts.game = p_game and ts.grade = p_grade and ts.week = p_week;
  if v_old is null then
    insert into public.trophy_stickers(user_id, game, grade, week, place, points) values (auth.uid(), p_game, p_grade, p_week, v_place, v_points);
    return query select v_place, v_points, true;
  elsif v_place < v_old then
    update public.trophy_stickers ts set place = v_place, points = v_points
     where ts.user_id = auth.uid() and ts.game = p_game and ts.grade = p_grade and ts.week = p_week;
    return query select v_place, v_points, true;
  else
    return query select v_old, v_points, false;
  end if;
end $$;

revoke all on function public.fun_top3(text, text, timestamptz) from public, anon;
revoke all on function public.claim_trophy(text, text, timestamptz, text) from public, anon;
grant execute on function public.fun_top3(text, text, timestamptz) to authenticated;
grant execute on function public.claim_trophy(text, text, timestamptz, text) to authenticated;