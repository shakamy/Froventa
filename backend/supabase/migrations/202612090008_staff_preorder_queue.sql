-- Staff reads customer preorder requests through an authorized queue function.
create or replace function public.staff_preorder_queue()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.has_staff_role(array['owner','admin','orders']) then
    raise exception 'Orders staff access required' using errcode='42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id',r.id,'reference',r.reference,'status',r.status,'preferred_date',r.preferred_date,
      'submitted_at',r.submitted_at,'customer_id',r.customer_id,
      'customer_name',c.full_name,'customer_phone',c.whatsapp,'customer_email',u.email,
      'items',(select coalesce(jsonb_agg(jsonb_build_object(
        'request_item_id',i.id,'variant_id',v.id,'product',p.name,'variant',v.name,
        'division',p.division,'quantity',i.quantity,'requested_price_ngn',i.requested_at_price_ngn
      ) order by i.id),'[]'::jsonb)
        from public.preorder_request_items i
        join public.product_variants v on v.id=i.variant_id
        join public.products p on p.id=v.product_id
        where i.request_id=r.id)
    ) order by r.submitted_at desc)
    from public.preorder_requests r
    join public.customer_profiles c on c.user_id=r.customer_id
    join auth.users u on u.id=r.customer_id
  ),'[]'::jsonb);
end;
$$;

revoke all on function public.staff_preorder_queue() from public,anon;
grant execute on function public.staff_preorder_queue() to authenticated;
