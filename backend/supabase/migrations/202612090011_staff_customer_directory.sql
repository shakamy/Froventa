create or replace function public.staff_customer_directory()
returns jsonb language plpgsql security definer set search_path='' as $$
begin
  if not private.has_staff_role(array['owner','admin','orders']) then
    raise exception 'Customer directory access required' using errcode='42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'user_id', p.user_id,
      'name', p.full_name,
      'phone', p.whatsapp,
      'email', u.email,
      'created_at', p.created_at,
      'order_count', (select count(*) from public.orders o where o.customer_id=p.user_id),
      'completed_spend_ngn', coalesce((select sum(o.total_ngn) from public.orders o where o.customer_id=p.user_id and o.completed_at is not null and o.payment_status='Paid'),0),
      'last_order_at', (select max(o.created_at) from public.orders o where o.customer_id=p.user_id)
    ) order by p.created_at desc)
    from public.customer_profiles p
    join auth.users u on u.id=p.user_id
  ), '[]'::jsonb);
end; $$;

revoke all on function public.staff_customer_directory() from public,anon;
grant execute on function public.staff_customer_directory() to authenticated;
