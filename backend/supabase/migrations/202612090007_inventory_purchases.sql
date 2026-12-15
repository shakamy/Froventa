-- Inventory and purchases are kept in normalized records and changed only by
-- transactional staff functions. No inventory state is stored in the browser.
alter table public.inventory_balances
  add column if not exists minimum_stock integer not null default 0
    check (minimum_stock >= 0);

create table public.purchase_batches (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  supplier text not null check (length(trim(supplier)) between 1 and 160),
  invoice_reference text not null default '',
  purchased_on date not null,
  note text not null default '',
  status text not null default 'Draft' check (status in ('Draft','Received','Cancelled')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  received_at timestamptz,
  cancelled_at timestamptz
);

create table public.purchase_batch_items (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.purchase_batches(id) on delete restrict,
  variant_id uuid not null references public.product_variants(id) on delete restrict,
  quantity integer not null check (quantity between 1 and 1000000),
  unit_cost_ngn bigint not null check (unit_cost_ngn >= 0),
  selling_price_ngn bigint check (selling_price_ngn >= 0),
  unique(batch_id, variant_id)
);

alter table public.inventory_balances enable row level security;
alter table public.inventory_movements enable row level security;
alter table public.purchase_batches enable row level security;
alter table public.purchase_batch_items enable row level security;

create policy inventory_balance_staff_read on public.inventory_balances for select to authenticated
using (private.has_staff_role(array['owner','admin','inventory']));
create policy inventory_movements_staff_read on public.inventory_movements for select to authenticated
using (private.has_staff_role(array['owner','admin','inventory']));
create policy purchase_batches_staff_read on public.purchase_batches for select to authenticated
using (private.has_staff_role(array['owner','admin','inventory']));
create policy purchase_items_staff_read on public.purchase_batch_items for select to authenticated
using (exists(select 1 from public.purchase_batches b where b.id=batch_id
  and private.has_staff_role(array['owner','admin','inventory'])));

revoke all on public.inventory_balances, public.inventory_movements,
  public.purchase_batches, public.purchase_batch_items from anon, authenticated;
grant select on public.inventory_balances, public.inventory_movements,
  public.purchase_batches, public.purchase_batch_items to authenticated;

-- Ensure each variant has a balance row for inventory and preorder checks.
insert into public.inventory_balances(variant_id)
select id from public.product_variants
on conflict (variant_id) do nothing;

create or replace function public.ensure_variant_inventory_balance()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.inventory_balances(variant_id) values(new.id)
  on conflict (variant_id) do nothing;
  return new;
end;
$$;
drop trigger if exists product_variant_inventory_balance on public.product_variants;
create trigger product_variant_inventory_balance after insert on public.product_variants
for each row execute function public.ensure_variant_inventory_balance();
revoke all on function public.ensure_variant_inventory_balance() from public, anon, authenticated;

create or replace function public.staff_inventory_snapshot()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.has_staff_role(array['owner','admin','inventory']) then
    raise exception 'Inventory access required' using errcode='42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'variant_id',v.id,'product_id',p.product_code,'product',p.name,'variant',v.name,
      'sku',v.sku,'on_hand',b.on_hand,'reserved',b.reserved,
      'available',b.on_hand-b.reserved,'minimum_stock',b.minimum_stock,
      'unit_cost_ngn',v.cost_ngn,'selling_price_ngn',v.price_ngn
    ) order by p.name,v.name)
    from public.product_variants v
    join public.products p on p.id=v.product_id
    join public.inventory_balances b on b.variant_id=v.id
    where p.publication_status <> 'archived'
  ),'[]'::jsonb);
end;
$$;

create or replace function public.staff_save_purchase_draft(
  p_supplier text,p_purchased_on date,p_invoice_reference text,p_note text,p_lines jsonb
) returns text language plpgsql security definer set search_path = '' as $$
declare v_batch uuid; v_ref text := 'PIN-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,10)); v_line jsonb;
begin
  if not private.has_staff_role(array['owner','admin','inventory']) then
    raise exception 'Inventory access required' using errcode='42501';
  end if;
  if nullif(trim(p_supplier),'') is null or p_purchased_on is null
     or p_lines is null or jsonb_typeof(p_lines)<>'array' or jsonb_array_length(p_lines)=0 then
    raise exception 'Supplier, date and purchase lines are required';
  end if;
  if exists(select 1 from jsonb_array_elements(p_lines) x
    group by x->>'variant_id' having count(*)>1) then
    raise exception 'Each variant can appear once in a purchase';
  end if;
  insert into public.purchase_batches(reference,supplier,purchased_on,invoice_reference,note,created_by)
    values(v_ref,trim(p_supplier),p_purchased_on,coalesce(trim(p_invoice_reference),''),coalesce(trim(p_note),''),(select auth.uid()))
    returning id into v_batch;
  for v_line in select value from jsonb_array_elements(p_lines) loop
    if coalesce((v_line->>'quantity')::integer,0)<1 or coalesce((v_line->>'unit_cost_ngn')::bigint,-1)<0
       or (v_line ? 'selling_price_ngn' and nullif(v_line->>'selling_price_ngn','') is not null and (v_line->>'selling_price_ngn')::bigint<0) then
      raise exception 'Purchase quantities and prices are invalid';
    end if;
    insert into public.purchase_batch_items(batch_id,variant_id,quantity,unit_cost_ngn,selling_price_ngn)
    select v_batch,v.id,(v_line->>'quantity')::integer,(v_line->>'unit_cost_ngn')::bigint,
      nullif(v_line->>'selling_price_ngn','')::bigint
    from public.product_variants v where v.id=(v_line->>'variant_id')::uuid;
    if not found then raise exception 'A purchase variant no longer exists'; end if;
  end loop;
  return v_ref;
end;
$$;

create or replace function public.staff_receive_purchase(p_reference text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_batch public.purchase_batches%rowtype; v_line record;
begin
  if not private.has_staff_role(array['owner','admin','inventory']) then
    raise exception 'Inventory access required' using errcode='42501';
  end if;
  select * into v_batch from public.purchase_batches where reference=p_reference for update;
  if not found or v_batch.status<>'Draft' then raise exception 'Only a draft purchase can be received'; end if;
  for v_line in
    select i.*,v.product_id from public.purchase_batch_items i
    join public.product_variants v on v.id=i.variant_id
    where i.batch_id=v_batch.id order by i.variant_id for update of v
  loop
    update public.inventory_balances set on_hand=on_hand+v_line.quantity,updated_at=now()
      where variant_id=v_line.variant_id;
    update public.product_variants set cost_ngn=v_line.unit_cost_ngn,
      price_ngn=coalesce(v_line.selling_price_ngn,price_ngn) where id=v_line.variant_id;
    insert into public.inventory_movements(variant_id,movement_type,quantity_delta,note,actor_id)
      values(v_line.variant_id,'purchase_received',v_line.quantity,
        'Purchase '||v_batch.reference||' received from '||v_batch.supplier,(select auth.uid()));
  end loop;
  update public.purchase_batches set status='Received',received_at=now() where id=v_batch.id;
end;
$$;

create or replace function public.staff_update_purchase_draft(
  p_reference text,p_supplier text,p_purchased_on date,p_invoice_reference text,p_note text,p_lines jsonb
) returns void language plpgsql security definer set search_path = '' as $$
declare v_batch public.purchase_batches%rowtype; v_line jsonb;
begin
  if not private.has_staff_role(array['owner','admin','inventory']) then
    raise exception 'Inventory access required' using errcode='42501';
  end if;
  select * into v_batch from public.purchase_batches where reference=p_reference for update;
  if not found or v_batch.status<>'Draft' then raise exception 'Only a draft purchase can be edited'; end if;
  if nullif(trim(p_supplier),'') is null or p_purchased_on is null
     or p_lines is null or jsonb_typeof(p_lines)<>'array' or jsonb_array_length(p_lines)=0 then
    raise exception 'Supplier, date and purchase lines are required';
  end if;
  if exists(select 1 from jsonb_array_elements(p_lines) x
    group by x->>'variant_id' having count(*)>1) then
    raise exception 'Each variant can appear once in a purchase';
  end if;
  delete from public.purchase_batch_items where batch_id=v_batch.id;
  for v_line in select value from jsonb_array_elements(p_lines) loop
    if coalesce((v_line->>'quantity')::integer,0)<1 or coalesce((v_line->>'unit_cost_ngn')::bigint,-1)<0
       or (v_line ? 'selling_price_ngn' and nullif(v_line->>'selling_price_ngn','') is not null and (v_line->>'selling_price_ngn')::bigint<0) then
      raise exception 'Purchase quantities and prices are invalid';
    end if;
    insert into public.purchase_batch_items(batch_id,variant_id,quantity,unit_cost_ngn,selling_price_ngn)
    select v_batch.id,v.id,(v_line->>'quantity')::integer,(v_line->>'unit_cost_ngn')::bigint,
      nullif(v_line->>'selling_price_ngn','')::bigint
    from public.product_variants v where v.id=(v_line->>'variant_id')::uuid;
    if not found then raise exception 'A purchase variant no longer exists'; end if;
  end loop;
  update public.purchase_batches set supplier=trim(p_supplier),purchased_on=p_purchased_on,
    invoice_reference=coalesce(trim(p_invoice_reference),''),note=coalesce(trim(p_note),'' ) where id=v_batch.id;
end;
$$;

create or replace function public.staff_cancel_purchase(p_reference text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.has_staff_role(array['owner','admin','inventory']) then
    raise exception 'Inventory access required' using errcode='42501';
  end if;
  update public.purchase_batches set status='Cancelled',cancelled_at=now()
  where reference=p_reference and status='Draft';
  if not found then raise exception 'Only a draft purchase can be cancelled'; end if;
end;
$$;

create or replace function public.staff_adjust_inventory(
  p_variant_id uuid,p_delta integer,p_reason text
) returns integer language plpgsql security definer set search_path = '' as $$
declare v_balance public.inventory_balances%rowtype; v_next integer;
begin
  if not private.has_staff_role(array['owner','admin','inventory']) then
    raise exception 'Inventory access required' using errcode='42501';
  end if;
  if p_delta=0 or nullif(trim(p_reason),'') is null then raise exception 'Quantity and reason are required'; end if;
  select * into v_balance from public.inventory_balances where variant_id=p_variant_id for update;
  if not found then raise exception 'Inventory record not found'; end if;
  v_next := v_balance.on_hand + p_delta;
  if v_next<0 or v_next<v_balance.reserved then raise exception 'Adjustment cannot make physical stock negative or lower than reserved stock'; end if;
  update public.inventory_balances set on_hand=v_next,updated_at=now() where variant_id=p_variant_id;
  insert into public.inventory_movements(variant_id,movement_type,quantity_delta,note,actor_id)
    values(p_variant_id,'stock_adjustment',p_delta,trim(p_reason),(select auth.uid()));
  return v_next;
end;
$$;

create or replace function public.staff_set_minimum_stock(p_variant_id uuid,p_minimum integer)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.has_staff_role(array['owner','admin','inventory']) then
    raise exception 'Inventory access required' using errcode='42501';
  end if;
  if p_minimum<0 then raise exception 'Minimum stock cannot be negative'; end if;
  update public.inventory_balances set minimum_stock=p_minimum,updated_at=now() where variant_id=p_variant_id;
  if not found then raise exception 'Inventory record not found'; end if;
end;
$$;

create or replace function public.staff_purchase_history()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.has_staff_role(array['owner','admin','inventory']) then raise exception 'Inventory access required' using errcode='42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
    'reference',b.reference,'supplier',b.supplier,'date',b.purchased_on,'status',b.status,
    'invoice',b.invoice_reference,'note',b.note,
    'items',(select coalesce(jsonb_agg(jsonb_build_object(
      'variant_id',i.variant_id,'product',p.name,'variant',v.name,'quantity',i.quantity,
      'unit_cost_ngn',i.unit_cost_ngn,'selling_price_ngn',i.selling_price_ngn
    ) order by p.name,v.name),'[]'::jsonb)
      from public.purchase_batch_items i join public.product_variants v on v.id=i.variant_id
      join public.products p on p.id=v.product_id where i.batch_id=b.id)
  ) order by b.created_at desc) from public.purchase_batches b),'[]'::jsonb);
end;
$$;

revoke all on function public.staff_inventory_snapshot() from public,anon;
revoke all on function public.staff_save_purchase_draft(text,date,text,text,jsonb) from public,anon;
revoke all on function public.staff_receive_purchase(text) from public,anon;
revoke all on function public.staff_update_purchase_draft(text,text,date,text,text,jsonb) from public,anon;
revoke all on function public.staff_cancel_purchase(text) from public,anon;
revoke all on function public.staff_adjust_inventory(uuid,integer,text) from public,anon;
revoke all on function public.staff_set_minimum_stock(uuid,integer) from public,anon;
revoke all on function public.staff_purchase_history() from public,anon;
grant execute on function public.staff_inventory_snapshot() to authenticated;
grant execute on function public.staff_save_purchase_draft(text,date,text,text,jsonb) to authenticated;
grant execute on function public.staff_receive_purchase(text) to authenticated;
grant execute on function public.staff_update_purchase_draft(text,text,date,text,text,jsonb) to authenticated;
grant execute on function public.staff_cancel_purchase(text) to authenticated;
grant execute on function public.staff_adjust_inventory(uuid,integer,text) to authenticated;
grant execute on function public.staff_set_minimum_stock(uuid,integer) to authenticated;
grant execute on function public.staff_purchase_history() to authenticated;
