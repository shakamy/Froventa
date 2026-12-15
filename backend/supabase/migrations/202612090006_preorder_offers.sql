-- Secure customer offer links and atomic preorder offer lifecycle.
alter table public.preorder_offers add column response_token_hash text unique;

create or replace function public.staff_issue_preorder_offer(
  p_request_id uuid,
  p_items jsonb,
  p_delivery_fee_ngn bigint default 0
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_request record;
  v_item jsonb;
  v_request_item record;
  v_variant record;
  v_res record;
  v_offer_id uuid;
  v_version integer;
  v_token text := encode(extensions.gen_random_bytes(32),'hex');
  v_subtotal bigint := 0;
  v_total bigint;
  v_qty integer;
  v_price bigint;
  v_decision text;
  v_expires timestamptz := now() + interval '24 hours';
begin
  if not private.has_staff_role(array['owner','admin','orders']) then
    raise exception 'Orders staff access required' using errcode = '42501';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Review every requested item before issuing an offer';
  end if;
  if coalesce(p_delivery_fee_ngn,0) < 0 then raise exception 'Delivery fee cannot be negative'; end if;

  select * into v_request from public.preorder_requests where id=p_request_id for update;
  if not found or v_request.status in ('Accepted','Declined','Cancelled','Expired') then
    raise exception 'This preorder request is no longer open';
  end if;
  -- Expired offers release their reservations before the next offer is issued.
  for v_res in
    select * from public.stock_reservations
    where offer_id in (
      select id from public.preorder_offers
      where request_id=p_request_id and status='Offer sent' and expires_at<=now()
    ) and status='Reserved'
    for update
  loop
    update public.inventory_balances
      set reserved=greatest(0,reserved-v_res.quantity),updated_at=now()
      where variant_id=v_res.variant_id;
    update public.stock_reservations
      set status='Expired',completed_at=now() where id=v_res.id;
  end loop;
  update public.preorder_offers set status='Expired',responded_at=now()
    where request_id=p_request_id and status='Offer sent' and expires_at<=now();
  if exists(select 1 from public.preorder_offers o where o.request_id=p_request_id and o.status='Offer sent' and o.expires_at>now()) then
    raise exception 'An active offer already exists for this request';
  end if;
  if (select count(*) from public.preorder_request_items where request_id=p_request_id)
       <> jsonb_array_length(p_items) then
    raise exception 'Review each requested line exactly once';
  end if;
  if exists(
    select 1 from jsonb_array_elements(p_items) i
    group by i->>'request_item_id' having count(*)>1
  ) then raise exception 'A requested line can appear only once'; end if;

  v_version := coalesce((select max(version)+1 from public.preorder_offers where request_id=p_request_id),1);
  insert into public.preorder_offers(request_id,version,status,subtotal_ngn,delivery_fee_ngn,total_ngn,expires_at,response_token_hash)
  values(p_request_id,v_version,'Offer sent',0,p_delivery_fee_ngn,p_delivery_fee_ngn,v_expires,encode(extensions.digest(v_token,'sha256'),'hex'))
  returning id into v_offer_id;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    select ri.id,ri.variant_id,ri.quantity,pr.name as product_name,pv.name as variant_name
      into v_request_item
    from public.preorder_request_items ri
    join public.product_variants pv on pv.id=ri.variant_id
    join public.products pr on pr.id=pv.product_id
    where ri.id=(v_item->>'request_item_id')::uuid and ri.request_id=p_request_id;
    if not found then raise exception 'A requested line does not belong to this preorder'; end if;

    v_decision := coalesce(v_item->>'decision','Approved');
    v_qty := coalesce((v_item->>'quantity')::integer,v_request_item.quantity);
    v_price := coalesce((v_item->>'unit_price_ngn')::bigint,0);
    if v_decision not in ('Approved','Reduced','Rejected','Substituted') or v_qty < 1 or v_qty > v_request_item.quantity or v_price < 0 then
      raise exception 'Offer line values are invalid';
    end if;

    if v_decision='Rejected' then
      v_price := 0;
      insert into public.preorder_offer_items(offer_id,variant_id,item_name_snapshot,variant_name_snapshot,quantity,unit_price_ngn,decision,decision_note)
      values(v_offer_id,v_request_item.variant_id,v_request_item.product_name,v_request_item.variant_name,v_qty,v_price,v_decision,coalesce(v_item->>'decision_note',''));
      continue;
    end if;

    select pv.id,pv.name as variant_name,pv.price_ngn,pr.name as product_name,b.on_hand,b.reserved
      into v_variant
    from public.product_variants pv
    join public.products pr on pr.id=pv.product_id
    join public.inventory_balances b on b.variant_id=pv.id
    where pv.id=coalesce(nullif(v_item->>'variant_id','')::uuid,v_request_item.variant_id)
      and pr.publication_status='published'
      and pv.availability='Available'
    for update of b;
    if not found or v_variant.on_hand-v_variant.reserved < v_qty then
      raise exception 'Offer quantities must be covered by currently available stock';
    end if;
    update public.inventory_balances set reserved=reserved+v_qty,updated_at=now() where variant_id=v_variant.id;
    insert into public.stock_reservations(offer_id,variant_id,quantity,status,expires_at)
      values(v_offer_id,v_variant.id,v_qty,'Reserved',v_expires);
    insert into public.preorder_offer_items(offer_id,variant_id,item_name_snapshot,variant_name_snapshot,quantity,unit_price_ngn,decision,decision_note)
      values(v_offer_id,v_variant.id,v_variant.product_name,v_variant.variant_name,v_qty,v_price,v_decision,coalesce(v_item->>'decision_note',''));
    v_subtotal := v_subtotal + v_price*v_qty;
  end loop;

  if v_subtotal=0 then raise exception 'An offer needs at least one approved item with a price'; end if;
  v_total := v_subtotal + p_delivery_fee_ngn;
  update public.preorder_offers set subtotal_ngn=v_subtotal,total_ngn=v_total where id=v_offer_id;
  update public.preorder_requests set status='Offer sent',updated_at=now() where id=p_request_id;
  return jsonb_build_object('offer_id',v_offer_id,'version',v_version,'token',v_token,'expires_at',v_expires,'total_ngn',v_total);
end;
$$;

create or replace function public.customer_offer_details(p_token text)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_offer record; v_items jsonb;
begin
  if auth.uid() is null then raise exception 'Sign in to view this offer' using errcode='28000'; end if;
  select o.*,r.reference as request_reference,r.customer_id,c.full_name as customer_name
    into v_offer
  from public.preorder_offers o
  join public.preorder_requests r on r.id=o.request_id
  join public.customer_profiles c on c.user_id=r.customer_id
  where o.response_token_hash=encode(extensions.digest(coalesce(p_token,''),'sha256'),'hex')
    and r.customer_id=(select auth.uid());
  if not found then raise exception 'Offer link is invalid or does not belong to this account'; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'product',item_name_snapshot,'variant',variant_name_snapshot,
    'quantity',quantity,'unit_price_ngn',unit_price_ngn,'decision',decision,'decision_note',decision_note
  ) order by id),'[]'::jsonb) into v_items
  from public.preorder_offer_items where offer_id=v_offer.id;
  return jsonb_build_object('id',v_offer.id,'reference',v_offer.request_reference,'customer_name',v_offer.customer_name,'version',v_offer.version,
    'status',v_offer.status,'subtotal_ngn',v_offer.subtotal_ngn,'delivery_fee_ngn',v_offer.delivery_fee_ngn,
    'total_ngn',v_offer.total_ngn,'expires_at',v_offer.expires_at,'items',v_items);
end;
$$;

create or replace function public.customer_respond_to_offer(p_token text,p_decision text)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_offer record; v_customer uuid := (select auth.uid()); v_order_id uuid; v_order_ref text;
  v_res record; v_item record;
begin
  if v_customer is null then raise exception 'Sign in to respond to this offer' using errcode='28000'; end if;
  if p_decision not in ('Accepted','Declined') then raise exception 'Choose accept or decline'; end if;
  select o.*,r.customer_id,r.reference as request_reference into v_offer
  from public.preorder_offers o join public.preorder_requests r on r.id=o.request_id
  where o.response_token_hash=encode(extensions.digest(coalesce(p_token,''),'sha256'),'hex')
  for update of o,r;
  if not found or v_offer.customer_id<>v_customer then raise exception 'Offer link is invalid or does not belong to this account'; end if;
  if v_offer.status<>'Offer sent' then return jsonb_build_object('status',v_offer.status); end if;

  if v_offer.expires_at<=now() then
    for v_res in select * from public.stock_reservations where offer_id=v_offer.id and status='Reserved' for update loop
      update public.inventory_balances set reserved=greatest(0,reserved-v_res.quantity),updated_at=now() where variant_id=v_res.variant_id;
      update public.stock_reservations set status='Expired',completed_at=now() where id=v_res.id;
    end loop;
    update public.preorder_offers set status='Expired',responded_at=now() where id=v_offer.id;
    update public.preorder_requests set status='Expired',updated_at=now() where id=v_offer.request_id;
    return jsonb_build_object('status','Expired');
  end if;

  if p_decision='Declined' then
    for v_res in select * from public.stock_reservations where offer_id=v_offer.id and status='Reserved' for update loop
      update public.inventory_balances set reserved=greatest(0,reserved-v_res.quantity),updated_at=now() where variant_id=v_res.variant_id;
      update public.stock_reservations set status='Released',completed_at=now() where id=v_res.id;
    end loop;
    update public.preorder_offers set status='Declined',responded_at=now() where id=v_offer.id;
    update public.preorder_requests set status='Declined',updated_at=now() where id=v_offer.request_id;
    return jsonb_build_object('status','Declined');
  end if;

  if exists(select 1 from public.stock_reservations where offer_id=v_offer.id and status='Reserved' and expires_at<=now()) then
    raise exception 'The reserved stock is no longer available';
  end if;
  v_order_ref := 'FRO-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,10));
  insert into public.orders(reference,customer_id,source,preorder_offer_id,status,payment_status,subtotal_ngn,delivery_fee_ngn,total_ngn)
  values(v_order_ref,v_customer,'accepted_preorder',v_offer.id,'Received','Unpaid',v_offer.subtotal_ngn,v_offer.delivery_fee_ngn,v_offer.total_ngn)
  returning id into v_order_id;
  insert into public.order_items(order_id,variant_id,product_name_snapshot,variant_name_snapshot,quantity,unit_price_ngn)
  select v_order_id,variant_id,item_name_snapshot,variant_name_snapshot,quantity,unit_price_ngn
  from public.preorder_offer_items where offer_id=v_offer.id and decision<>'Rejected';
  insert into public.order_events(order_id,status,note,actor_id)
  values(v_order_id,'Received','Preorder offer accepted; payment is due. No payment has been verified.',v_customer);

  for v_res in select * from public.stock_reservations where offer_id=v_offer.id and status='Reserved' for update loop
    update public.inventory_balances set on_hand=on_hand-v_res.quantity,reserved=reserved-v_res.quantity,updated_at=now()
      where variant_id=v_res.variant_id and on_hand>=v_res.quantity and reserved>=v_res.quantity;
    if not found then raise exception 'Reserved stock could not be reconciled'; end if;
    update public.stock_reservations set status='Fulfilled',completed_at=now() where id=v_res.id;
    insert into public.inventory_movements(variant_id,movement_type,quantity_delta,order_id,preorder_offer_id,note,actor_id)
      values(v_res.variant_id,'preorder_acceptance',-v_res.quantity,v_order_id,v_offer.id,'Stock deducted after customer acceptance.',v_customer);
  end loop;
  update public.preorder_offers set status='Accepted',responded_at=now() where id=v_offer.id;
  update public.preorder_requests set status='Accepted',updated_at=now() where id=v_offer.request_id;
  return jsonb_build_object('status','Accepted','order_reference',v_order_ref);
end;
$$;

revoke all on function public.staff_issue_preorder_offer(uuid,jsonb,bigint) from public,anon;
revoke all on function public.customer_offer_details(text) from public,anon;
revoke all on function public.customer_respond_to_offer(text,text) from public,anon;
grant execute on function public.staff_issue_preorder_offer(uuid,jsonb,bigint) to authenticated;
grant execute on function public.customer_offer_details(text) to authenticated;
grant execute on function public.customer_respond_to_offer(text,text) to authenticated;
