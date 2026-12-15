-- Customer cart and immediate-order request storage. Requests remain unaccepted
-- until Froventa reviews them; creating one never reserves or deducts stock.
create table public.customer_cart_items (
  customer_id uuid not null references public.customer_profiles (user_id) on delete cascade,
  variant_id uuid not null references public.product_variants (id) on delete restrict,
  quantity integer not null check (quantity between 1 and 99),
  updated_at timestamptz not null default now(),
  primary key (customer_id, variant_id)
);

create table public.immediate_order_requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  customer_id uuid not null references public.customer_profiles (user_id) on delete restrict,
  fulfilment_method text not null check (fulfilment_method in ('Delivery', 'Pickup')),
  delivery_address text,
  pickup_location text,
  subtotal_ngn bigint not null check (subtotal_ngn >= 0),
  delivery_fee_ngn bigint,
  status text not null default 'Submitted' check (status in ('Submitted', 'Reviewed', 'Converted', 'Declined', 'Cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((fulfilment_method = 'Delivery' and nullif(trim(delivery_address), '') is not null)
      or (fulfilment_method = 'Pickup' and nullif(trim(pickup_location), '') is not null))
);

create table public.immediate_order_request_items (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.immediate_order_requests (id) on delete restrict,
  variant_id uuid references public.product_variants (id) on delete set null,
  product_name_snapshot text not null,
  variant_name_snapshot text not null default '',
  quantity integer not null check (quantity between 1 and 99),
  unit_price_ngn bigint not null check (unit_price_ngn >= 0),
  line_total_ngn bigint generated always as (quantity * unit_price_ngn) stored
);

alter table public.customer_cart_items enable row level security;
alter table public.immediate_order_requests enable row level security;
alter table public.immediate_order_request_items enable row level security;

grant select, insert, update, delete on public.customer_cart_items to authenticated;
grant select on public.immediate_order_requests, public.immediate_order_request_items to authenticated;

create policy customer_cart_read_own on public.customer_cart_items for select to authenticated
using (customer_id = (select auth.uid()));
create policy customer_cart_insert_own on public.customer_cart_items for insert to authenticated
with check (customer_id = (select auth.uid()));
create policy customer_cart_update_own on public.customer_cart_items for update to authenticated
using (customer_id = (select auth.uid())) with check (customer_id = (select auth.uid()));
create policy customer_cart_delete_own on public.customer_cart_items for delete to authenticated
using (customer_id = (select auth.uid()));

create policy immediate_request_read_own_or_staff on public.immediate_order_requests for select to authenticated
using (customer_id = (select auth.uid()) or private.has_staff_role(array['owner','admin','orders']));
create policy immediate_request_items_read_own_or_staff on public.immediate_order_request_items for select to authenticated
using (exists (
  select 1 from public.immediate_order_requests r
  where r.id = request_id
    and (r.customer_id = (select auth.uid()) or private.has_staff_role(array['owner','admin','orders']))
));

create or replace function public.customer_submit_order_request (
  p_fulfilment_method text,
  p_delivery_address text,
  p_pickup_location text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_customer uuid := (select auth.uid());
  v_reference text := 'FRO-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
  v_request_id uuid;
  v_subtotal bigint;
begin
  if v_customer is null then raise exception 'Sign in is required' using errcode = '28000'; end if;
  if p_fulfilment_method not in ('Delivery', 'Pickup') then raise exception 'Choose a valid fulfilment method'; end if;
  if p_fulfilment_method = 'Delivery' and nullif(trim(p_delivery_address), '') is null then raise exception 'Delivery address is required'; end if;
  if p_fulfilment_method = 'Pickup' and nullif(trim(p_pickup_location), '') is null then raise exception 'Pickup location is required'; end if;
  perform 1 from public.customer_cart_items c where c.customer_id = v_customer for update;
  perform 1 from public.product_variants v
  join public.customer_cart_items c on c.variant_id = v.id
  where c.customer_id = v_customer for share of v;

  select coalesce(sum(v.price_ngn * c.quantity), 0) into v_subtotal
  from public.customer_cart_items c
  join public.product_variants v on v.id = c.variant_id
  join public.products p on p.id = v.product_id
  where c.customer_id = v_customer
    and p.publication_status = 'published'
    and v.availability = 'Available';
  if not exists (select 1 from public.customer_cart_items where customer_id = v_customer) then
    raise exception 'Your cart is empty';
  end if;
  if exists (
    select 1 from public.customer_cart_items c
    join public.product_variants v on v.id = c.variant_id
    join public.products p on p.id = v.product_id
    where c.customer_id = v_customer
      and (p.publication_status <> 'published' or v.availability <> 'Available')
  ) then raise exception 'One or more cart items are no longer available'; end if;

  insert into public.immediate_order_requests
    (reference, customer_id, fulfilment_method, delivery_address, pickup_location, subtotal_ngn)
  values
    (v_reference, v_customer, p_fulfilment_method,
     case when p_fulfilment_method = 'Delivery' then trim(p_delivery_address) end,
     case when p_fulfilment_method = 'Pickup' then trim(p_pickup_location) end,
     v_subtotal)
  returning id into v_request_id;

  insert into public.immediate_order_request_items
    (request_id, variant_id, product_name_snapshot, variant_name_snapshot, quantity, unit_price_ngn)
  select v_request_id, v.id, p.name, v.name, c.quantity, v.price_ngn
  from public.customer_cart_items c
  join public.product_variants v on v.id = c.variant_id
  join public.products p on p.id = v.product_id
  where c.customer_id = v_customer;

  delete from public.customer_cart_items where customer_id = v_customer;
  return v_reference;
end;
$$;

revoke all on function public.customer_submit_order_request(text, text, text) from public, anon;
grant execute on function public.customer_submit_order_request(text, text, text) to authenticated;

create or replace function public.customer_preorder_eligible (p_variant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.product_variants v
    join public.products p on p.id = v.product_id
    join public.inventory_balances b on b.variant_id = v.id
    where v.id = p_variant_id
      and p.publication_status = 'published'
      and v.allow_preorder
      and v.availability = 'Available'
      and b.on_hand - b.reserved <= 0
  );
$$;

create or replace function public.customer_submit_preorder_request (
  p_variant_id uuid,
  p_quantity integer,
  p_preferred_date date default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_customer uuid := (select auth.uid());
  v_reference text := 'PRE-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
  v_request_id uuid;
  v_variant record;
begin
  if v_customer is null then raise exception 'Sign in is required' using errcode = '28000'; end if;
  if p_quantity is null or p_quantity not between 1 and 99 then raise exception 'Enter a quantity from 1 to 99'; end if;

  select v.id, v.price_ngn into v_variant
  from public.product_variants v
  join public.products p on p.id = v.product_id
  join public.inventory_balances b on b.variant_id = v.id
  where v.id = p_variant_id
    and p.publication_status = 'published'
    and v.allow_preorder
    and v.availability = 'Available'
    and b.on_hand - b.reserved <= 0
  for update of b;
  if not found then raise exception 'This variant is not currently eligible for preorder'; end if;

  insert into public.preorder_requests (reference, customer_id, preferred_date)
  values (v_reference, v_customer, p_preferred_date)
  returning id into v_request_id;
  insert into public.preorder_request_items
    (request_id, variant_id, quantity, requested_at_price_ngn)
  values (v_request_id, v_variant.id, p_quantity, v_variant.price_ngn);
  return v_reference;
end;
$$;

revoke all on function public.customer_preorder_eligible(uuid) from public;
grant execute on function public.customer_preorder_eligible(uuid) to anon, authenticated;
revoke all on function public.customer_submit_preorder_request(uuid, integer, date) from public, anon;
grant execute on function public.customer_submit_preorder_request(uuid, integer, date) to authenticated;
