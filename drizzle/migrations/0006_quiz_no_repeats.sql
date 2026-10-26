-- Learning Hub 0006: the same quiz question can be saved only once (same grade, unit, words and picture;
-- capitals, extra spaces and curly quotes don't count). Removes doubles saved before, keeping the oldest.
-- The app adds questions with "on conflict do nothing", so a repeat is skipped, never doubled.
-- Safe to run more than once.

alter table public.quiz_questions add column if not exists qkey text generated always as (
  kind || '|' || grade || '|' || unit || '|' ||
  lower(regexp_replace(btrim(translate(question, chr(8217) || chr(8216) || chr(8220) || chr(8221), chr(39) || chr(39) || chr(34) || chr(34))), '\s+', ' ', 'g'))
  || '|' || pic
) stored;

delete from public.quiz_questions a
  using public.quiz_questions b
  where a.qkey = b.qkey and (a.created_at > b.created_at or (a.created_at = b.created_at and a.id > b.id));

create unique index if not exists quiz_questions_qkey_idx on public.quiz_questions (qkey);
