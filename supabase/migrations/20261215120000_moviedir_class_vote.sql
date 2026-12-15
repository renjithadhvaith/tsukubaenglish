-- 🎬 Movie Director live class vote (15 Dec 2026). Applied to project evtzpttsqccfazdgwyhu with the Supabase tools;
-- kept here as the record. Tiny and short-lived: room codes, team names and 1–3 star scores only. No direct table
-- access (RLS on, no policies); everything goes through md_open / md_join / md_vote / md_results. Rooms > 1 day old
-- are removed whenever a new room opens.
create table if not exists public.md_rooms (code text primary key check (code ~ '^[0-9]{4}$'), created_at timestamptz not null default now());
create table if not exists public.md_films (id bigint generated always as identity primary key, room text not null references public.md_rooms(code) on delete cascade, team text not null check (char_length(team) between 1 and 40), created_at timestamptz not null default now());
create table if not exists public.md_votes (film bigint not null references public.md_films(id) on delete cascade, room text not null references public.md_rooms(code) on delete cascade, voter text not null check (char_length(voter) between 8 and 40), scores smallint[] not null check (array_length(scores, 1) = 5 and 1 <= all(scores) and 3 >= all(scores)), created_at timestamptz not null default now(), primary key (film, voter));
-- (functions: see the migration "moviedir_class_vote" in the Supabase dashboard; same text as applied)
