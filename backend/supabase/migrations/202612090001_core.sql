-- Froventa online database foundation (Supabase/PostgreSQL).
-- Development scaffold only: staff setup, trusted order functions and archive jobs follow separately.
create extension if not exists pgcrypto;

create schema if not exists private;

create table public.customer_profiles (
  user_id uuid primary key references auth.users (id) on delete restrict,
  full_name text not null check (length(trim(full_name)) between 1 and 120),
  whatsapp text not null default '',
  communication_preferences jsonb not null default '{"orderUpdates":true,"academyUpdates":false}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create function public.handle_new_customer_profile () returns trigger language plpgsql security definer
set
  search_path = '' as $$
begin
  insert into public.customer_profiles(user_id, full_name, whatsapp)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 'Froventa customer'),
    coalesce(new.raw_user_meta_data ->> 'whatsapp', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created_customer_profile
after insert on auth.users for each row
execute function public.handle_new_customer_profile ();

revoke all on function public.handle_new_customer_profile ()
from
  public,
  anon,
  authenticated;

create table private.staff_roles (
  user_id uuid primary key references auth.users (id) on delete restrict,
  role text not null check (
    role in (
      'owner',
      'admin',
      'orders',
      'inventory',
      'finance',
      'fulfilment'
    )
  ),
  granted_at timestamptz not null default now(),
  granted_by uuid references auth.users (id) on delete set null
);

alter table private.staff_roles enable row level security;

revoke all on schema private
from
  public,
  anon,
  authenticated;

grant usage on schema private to authenticated;

create function private.has_staff_role (allowed_roles text[]) returns boolean language sql stable security definer
set
  search_path = '' as $$
  select exists (select 1 from private.staff_roles sr
    where sr.user_id = (select auth.uid()) and sr.role = any (allowed_roles));
$$;

revoke all on function private.has_staff_role (text[])
from
  public,
  anon;

grant
execute on function private.has_staff_role (text[]) to authenticated;

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  division text not null check (
    division in ('Creamery & Café', 'Supplies', 'Equipment')
  ),
  description text not null default '',
  image_url text,
  publication_status text not null default 'draft' check (
    publication_status in ('draft', 'published', 'archived')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete restrict,
  name text not null,
  measurement text not null default '',
  sku text,
  price_ngn bigint not null check (price_ngn >= 0),
  availability text not null default 'Available' check (availability in ('Available', 'Unavailable')),
  allow_preorder boolean not null default false,
  unique (product_id, name),
  unique (sku)
);

create table public.inventory_balances (
  variant_id uuid primary key references public.product_variants (id) on delete restrict,
  on_hand integer not null default 0,
  reserved integer not null default 0 check (reserved >= 0),
  updated_at timestamptz not null default now(),
  check (reserved <= greatest(on_hand, 0))
);

create table public.preorder_requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  customer_id uuid not null references public.customer_profiles (user_id) on delete restrict,
  preferred_date date,
  status text not null default 'Submitted' check (
    status in (
      'Submitted',
      'Awaiting review',
      'Offer sent',
      'Accepted',
      'Declined',
      'Expired',
      'Change request review',
      'Cancelled'
    )
  ),
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.preorder_request_items (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.preorder_requests (id) on delete restrict,
  variant_id uuid not null references public.product_variants (id) on delete restrict,
  quantity integer not null check (quantity > 0),
  requested_at_price_ngn bigint check (requested_at_price_ngn >= 0)
);

create table public.preorder_offers (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.preorder_requests (id) on delete restrict,
  version integer not null check (version > 0),
  status text not null check (
    status in (
      'Offer sent',
      'Accepted',
      'Declined',
      'Expired',
      'Superseded'
    )
  ),
  subtotal_ngn bigint not null check (subtotal_ngn >= 0),
  delivery_fee_ngn bigint not null default 0 check (delivery_fee_ngn >= 0),
  total_ngn bigint not null check (total_ngn = subtotal_ngn + delivery_fee_ngn),
  issued_at timestamptz not null default now(),
  expires_at timestamptz not null,
  responded_at timestamptz,
  unique (request_id, version)
);

create table public.preorder_offer_items (
  id uuid primary key default gen_random_uuid(),
  offer_id uuid not null references public.preorder_offers (id) on delete restrict,
  variant_id uuid not null references public.product_variants (id) on delete restrict,
  item_name_snapshot text not null,
  variant_name_snapshot text not null,
  quantity integer not null check (quantity > 0),
  unit_price_ngn bigint not null check (unit_price_ngn >= 0),
  decision text not null check (
    decision in ('Approved', 'Reduced', 'Rejected', 'Substituted')
  ),
  decision_note text not null default ''
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  customer_id uuid references public.customer_profiles (user_id) on delete restrict,
  source text not null check (source in ('immediate', 'accepted_preorder')),
  preorder_offer_id uuid unique references public.preorder_offers (id) on delete restrict,
  status text not null default 'Received' check (
    status in (
      'Received',
      'Reviewed',
      'Payment Confirmed & Order Approved',
      'Processing',
      'Ready',
      'Dispatched / Picked Up'
    )
  ),
  payment_status text not null default 'Unpaid' check (
    payment_status in (
      'Unpaid',
      'Partially paid',
      'Paid',
      'Refunded',
      'Partially refunded'
    )
  ),
  fulfilment_method text check (fulfilment_method in ('Delivery', 'Pickup')),
  delivery_address jsonb,
  pickup_location text,
  subtotal_ngn bigint not null check (subtotal_ngn >= 0),
  delivery_fee_ngn bigint not null default 0 check (delivery_fee_ngn >= 0),
  total_ngn bigint not null check (total_ngn = subtotal_ngn + delivery_fee_ngn),
  created_at timestamptz not null default now(),
  confirmed_at timestamptz,
  completed_at timestamptz,
  archived_at timestamptz,
  archive_batch_id uuid,
  correction_of_order_id uuid references public.orders (id) on delete restrict,
  check (
    (source = 'accepted_preorder') = (preorder_offer_id is not null)
  )
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete restrict,
  variant_id uuid references public.product_variants (id) on delete set null,
  product_name_snapshot text not null,
  variant_name_snapshot text not null default '',
  quantity integer not null check (quantity > 0),
  unit_price_ngn bigint not null check (unit_price_ngn >= 0),
  line_total_ngn bigint generated always as (quantity * unit_price_ngn) stored
);

create table public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete restrict,
  status text not null,
  note text not null default '',
  occurred_at timestamptz not null default now(),
  actor_id uuid references auth.users (id) on delete set null
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete restrict,
  amount_ngn bigint not null check (amount_ngn > 0),
  status text not null check (
    status in (
      'Pending verification',
      'Verified',
      'Rejected',
      'Refunded'
    )
  ),
  method text not null default 'Bank transfer',
  reference text,
  received_at timestamptz,
  verified_at timestamptz,
  verified_by uuid references auth.users (id) on delete set null,
  correction_of_payment_id uuid references public.payments (id) on delete restrict,
  created_at timestamptz not null default now()
);

create table public.fulfilment_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete restrict,
  status text not null,
  partner text,
  tracking_reference text,
  note text not null default '',
  occurred_at timestamptz not null default now(),
  actor_id uuid references auth.users (id) on delete set null
);

create table public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants (id) on delete restrict,
  movement_type text not null,
  quantity_delta integer not null check (quantity_delta <> 0),
  order_id uuid references public.orders (id) on delete restrict,
  preorder_offer_id uuid references public.preorder_offers (id) on delete restrict,
  note text not null default '',
  created_at timestamptz not null default now(),
  actor_id uuid references auth.users (id) on delete set null
);

create table public.stock_reservations (
  id uuid primary key default gen_random_uuid(),
  offer_id uuid not null references public.preorder_offers (id) on delete restrict,
  variant_id uuid not null references public.product_variants (id) on delete restrict,
  quantity integer not null check (quantity > 0),
  status text not null check (
    status in ('Reserved', 'Fulfilled', 'Released', 'Expired')
  ),
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table public.archive_batches (
  id uuid primary key default gen_random_uuid(),
  archive_month date not null check (
    extract(
      day
      from
        archive_month
    ) = 1
  ),
  reference text not null unique,
  status text not null default 'Preparing' check (
    status in (
      'Preparing',
      'Exported',
      'Imported',
      'Verified',
      'Backed up',
      'Online cleanup complete',
      'Failed'
    )
  ),
  manifest jsonb not null default '{}'::jsonb,
  expected_record_count bigint,
  imported_record_count bigint,
  checksum_sha256 text,
  exported_at timestamptz,
  offline_imported_at timestamptz,
  verified_at timestamptz,
  independent_backup_at timestamptz,
  online_deleted_at timestamptz,
  created_at timestamptz not null default now(),
  unique (archive_month)
);

alter table public.orders
add constraint orders_archive_batch_fk foreign key (archive_batch_id) references public.archive_batches (id) on delete restrict;

create index preorder_requests_customer_idx on public.preorder_requests (customer_id, submitted_at desc);

create index orders_customer_idx on public.orders (customer_id, created_at desc);

create index orders_archive_eligibility_idx on public.orders (completed_at)
where
  completed_at is not null
  and archived_at is null;

create index order_events_timeline_idx on public.order_events (order_id, occurred_at);

create index fulfilment_events_timeline_idx on public.fulfilment_events (order_id, occurred_at);

create index payments_order_idx on public.payments (order_id, created_at);

create index inventory_movements_variant_idx on public.inventory_movements (variant_id, created_at);

-- Customer and catalogue access is narrow. Writes that affect price, payment,
-- stock, staff workflow, or archiving must go through trusted server functions.
alter table public.customer_profiles enable row level security;

alter table public.products enable row level security;

alter table public.product_variants enable row level security;

alter table public.inventory_balances enable row level security;

alter table public.preorder_requests enable row level security;

alter table public.preorder_request_items enable row level security;

alter table public.preorder_offers enable row level security;

alter table public.preorder_offer_items enable row level security;

alter table public.orders enable row level security;

alter table public.order_items enable row level security;

alter table public.order_events enable row level security;

alter table public.payments enable row level security;

alter table public.fulfilment_events enable row level security;

alter table public.inventory_movements enable row level security;

alter table public.stock_reservations enable row level security;

alter table public.archive_batches enable row level security;

grant
select
  on public.customer_profiles to authenticated;

grant
update (full_name, whatsapp, communication_preferences) on public.customer_profiles to authenticated;

grant
select
  on public.products,
  public.product_variants to anon,
  authenticated;

grant
select
  on public.preorder_offers,
  public.preorder_offer_items,
  public.orders,
  public.order_items,
  public.order_events,
  public.payments,
  public.fulfilment_events to authenticated;

create policy customer_profile_read_own on public.customer_profiles for
select
  to authenticated using (
    user_id = (
      select
        auth.uid ()
    )
  );

create policy customer_profile_read_staff on public.customer_profiles for
select
  to authenticated using (
    private.has_staff_role (
      array[
        'owner',
        'admin',
        'orders',
        'finance',
        'fulfilment'
      ]
    )
  );

create policy customer_profile_update_own on public.customer_profiles
for update
  to authenticated using (
    user_id = (
      select
        auth.uid ()
    )
  )
with
  check (
    user_id = (
      select
        auth.uid ()
    )
  );

create policy products_read_published on public.products for
select
  to anon,
  authenticated using (publication_status = 'published');

create policy variants_read_published on public.product_variants for
select
  to anon,
  authenticated using (
    exists (
      select
        1
      from
        public.products p
      where
        p.id = product_id
        and p.publication_status = 'published'
    )
  );

create policy preorder_requests_read_own_or_staff on public.preorder_requests for
select
  to authenticated using (
    customer_id = (
      select
        auth.uid ()
    )
    or private.has_staff_role (array['owner', 'admin', 'orders'])
  );

create policy preorder_items_read_own_or_staff on public.preorder_request_items for
select
  to authenticated using (
    exists (
      select
        1
      from
        public.preorder_requests r
      where
        r.id = request_id
        and (
          r.customer_id = (
            select
              auth.uid ()
          )
          or private.has_staff_role (array['owner', 'admin', 'orders'])
        )
    )
  );

create policy preorder_offers_read_own_or_staff on public.preorder_offers for
select
  to authenticated using (
    exists (
      select
        1
      from
        public.preorder_requests r
      where
        r.id = request_id
        and (
          r.customer_id = (
            select
              auth.uid ()
          )
          or private.has_staff_role (array['owner', 'admin', 'orders'])
        )
    )
  );

create policy preorder_offer_items_read_own_or_staff on public.preorder_offer_items for
select
  to authenticated using (
    exists (
      select
        1
      from
        public.preorder_offers f
        join public.preorder_requests r on r.id = f.request_id
      where
        f.id = offer_id
        and (
          r.customer_id = (
            select
              auth.uid ()
          )
          or private.has_staff_role (array['owner', 'admin', 'orders'])
        )
    )
  );

create policy orders_read_own_or_staff on public.orders for
select
  to authenticated using (
    customer_id = (
      select
        auth.uid ()
    )
    or private.has_staff_role (
      array[
        'owner',
        'admin',
        'orders',
        'finance',
        'fulfilment'
      ]
    )
  );

create policy order_items_read_own_or_staff on public.order_items for
select
  to authenticated using (
    exists (
      select
        1
      from
        public.orders o
      where
        o.id = order_id
        and (
          o.customer_id = (
            select
              auth.uid ()
          )
          or private.has_staff_role (
            array[
              'owner',
              'admin',
              'orders',
              'finance',
              'fulfilment'
            ]
          )
        )
    )
  );

create policy order_events_read_own_or_staff on public.order_events for
select
  to authenticated using (
    exists (
      select
        1
      from
        public.orders o
      where
        o.id = order_id
        and (
          o.customer_id = (
            select
              auth.uid ()
          )
          or private.has_staff_role (
            array[
              'owner',
              'admin',
              'orders',
              'finance',
              'fulfilment'
            ]
          )
        )
    )
  );

create policy payments_read_own_or_staff on public.payments for
select
  to authenticated using (
    exists (
      select
        1
      from
        public.orders o
      where
        o.id = order_id
        and (
          o.customer_id = (
            select
              auth.uid ()
          )
          or private.has_staff_role (array['owner', 'admin', 'finance'])
        )
    )
  );

create policy fulfilment_events_read_own_or_staff on public.fulfilment_events for
select
  to authenticated using (
    exists (
      select
        1
      from
        public.orders o
      where
        o.id = order_id
        and (
          o.customer_id = (
            select
              auth.uid ()
          )
          or private.has_staff_role (array['owner', 'admin', 'fulfilment'])
        )
    )
  );

-- No browser policies on stock, inventory movements, staff roles or archive tables.
