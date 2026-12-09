-- Staff sign-in gate: expose only the caller's own database role to the CMS.
-- Staff role grants remain a trusted administrative operation.
create or replace function public.current_staff_role ()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select sr.role
  from private.staff_roles as sr
  where sr.user_id = (select auth.uid())
  limit 1;
$$;

revoke all on function public.current_staff_role () from public, anon;
grant execute on function public.current_staff_role () to authenticated;