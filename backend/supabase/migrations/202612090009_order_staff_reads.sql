-- Order staff can review published catalogue and available stock without cost data.
create or replace function public.staff_order_catalogue()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.has_staff_role(array['owner','admin','orders']) then
    raise exception 'Orders staff access required' using errcode='42501';
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
    'id',p.product_code,'name',p.name,'sku',p.product_sku,'category',p.category,
    'description',p.description,'status','Published','imageUrl',p.image_url,
    'division',p.division,
    'variants',(select coalesce(jsonb_agg(jsonb_build_object(
      'variant_id',v.id,'name',v.name,'measurement',v.measurement,'price',v.price_ngn,
      'sku',coalesce(v.sku,''),'availability',v.availability,'preorderEnabled',v.allow_preorder
    ) order by v.name),'[]'::jsonb)
      from public.product_variants v where v.product_id=p.id)
  ) order by p.name) from public.products p where p.publication_status='published'),'[]'::jsonb);
end;
$$;

create or replace function public.staff_order_inventory()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.has_staff_role(array['owner','admin','orders']) then
    raise exception 'Orders staff access required' using errcode='42501';
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
    'variant_id',v.id,'product_id',p.product_code,'product',p.name,'variant',v.name,
    'on_hand',b.on_hand,'reserved',b.reserved,'available',b.on_hand-b.reserved,
    'unit_cost_ngn',0,'minimum_stock',0
  ) order by p.name,v.name)
    from public.product_variants v join public.products p on p.id=v.product_id
    join public.inventory_balances b on b.variant_id=v.id
    where p.publication_status='published'),'[]'::jsonb);
end;
$$;

revoke all on function public.staff_order_catalogue() from public,anon;
revoke all on function public.staff_order_inventory() from public,anon;
grant execute on function public.staff_order_catalogue() to authenticated;
grant execute on function public.staff_order_inventory() to authenticated;
