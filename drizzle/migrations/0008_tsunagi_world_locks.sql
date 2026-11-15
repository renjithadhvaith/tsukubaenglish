-- Learning Hub 0008: teacher locks for Tsunagi's world (Nov 2026). Run once in Lovable Cloud → SQL. Safe to run again.
--   xtra.tv      📺 Renji's English Show (the TV in Tsunagi's house)
--   xtra.album5  🟧 Grade 5 album in the treasure chest (Planet Kizuna, Enjoy Communication)
--   xtra.album6  🟦 Grade 6 album in the treasure chest (Earth Album, Enjoy Communication)
-- They start LOCKED with a long secret code nobody knows, so nothing opens until the teacher sets a 4-number code
-- (Teacher page → Tsunagi's world) or opens them for a lesson. Before this file is run, the app keeps them open.

insert into public.locks (id, enabled, code_hash, is_default)
select x, true, extensions.crypt(gen_random_uuid()::text || gen_random_uuid()::text, extensions.gen_salt('bf')), false
from unnest(array['xtra.tv', 'xtra.album5', 'xtra.album6']) as x
on conflict (id) do nothing;

-- Same function as 0004, with one change: Tsunagi's world locks (ids starting with "xtra.") take a 4-number code.
-- Grade and unit locks still need 6 numbers; section locks still keep their secret code.
create or replace function public.teacher_update(
  lock_ids text[], new_code text default null, new_enabled boolean default null,
  open_minutes integer default null, relock boolean default false)
returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.is_owner() then raise exception 'Only the teacher can change locks.'; end if;
  if new_code is not null and not (
       new_code ~ '^[0-9]{6}$'
       or (new_code ~ '^[0-9]{4}$' and not exists (select 1 from unnest(lock_ids) as l(id) where l.id not like 'xtra.%'))
     ) then
    raise exception 'The code must be 6 numbers (4 numbers for Tsunagi''s world).';
  end if;
  update public.locks set
    code_hash  = case when new_code is not null then extensions.crypt(new_code, extensions.gen_salt('bf')) else code_hash end,
    is_default = case when new_code is not null then false else is_default end,
    enabled    = coalesce(new_enabled, enabled),
    open_until = case when open_minutes is not null then now() + make_interval(mins => open_minutes)
                      when relock then null else open_until end,
    version    = version + case when new_code is not null or relock then 1 else 0 end,
    updated_at = now()
  where id = any(lock_ids)
    and (new_code is null or position('#' in id) = 0); -- section locks keep their secret code
end $$;
revoke all on function public.teacher_update(text[], text, boolean, integer, boolean) from public;
grant execute on function public.teacher_update(text[], text, boolean, integer, boolean) to authenticated;
