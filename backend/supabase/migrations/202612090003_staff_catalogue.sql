-- Connect the existing CMS product catalogue to Supabase.
-- Catalogue writes require an owner or admin staff role.
alter table public.products
  add column if not exists product_code text,
  add column if not exists product_sku text not null default '',
  add column if not exists category text not null default 'Ice Cream';

create unique index if not exists products_product_code_key
  on public.products (product_code) where product_code is not null;

alter table public.product_variants
  add column if not exists cost_ngn bigint not null default 0
    check (cost_ngn >= 0);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 1572864,
        array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy product_images_public_read on storage.objects
for select to anon, authenticated
using (bucket_id = 'product-images');

create policy product_images_staff_insert on storage.objects
for insert to authenticated
with check (
  bucket_id = 'product-images'
  and private.has_staff_role (array['owner', 'admin'])
);

create policy product_images_staff_update on storage.objects
for update to authenticated
using (
  bucket_id = 'product-images'
  and private.has_staff_role (array['owner', 'admin'])
)
with check (
  bucket_id = 'product-images'
  and private.has_staff_role (array['owner', 'admin'])
);

create or replace function public.staff_catalogue_list ()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.has_staff_role (array['owner', 'admin']) then
    raise exception 'Catalogue access requires owner or admin role'
      using errcode = '42501';
  end if;

  return coalesce((
    select jsonb_agg(
      jsonb_build_object(
        'id', p.product_code,
        'name', p.name,
        'sku', p.product_sku,
        'category', p.category,
        'description', p.description,
        'status', case p.publication_status
          when 'published' then 'Published'
          when 'archived' then 'Archived'
          else 'Draft'
        end,
        'imageUrl', p.image_url,
        'variants', coalesce((
          select jsonb_agg(jsonb_build_object(
            'variant_id', v.id,
            'name', v.name,
            'measurement', v.measurement,
            'price', v.price_ngn,
            'cost', v.cost_ngn,
            'sku', coalesce(v.sku, ''),
            'availability', v.availability,
            'preorderEnabled', v.allow_preorder
          ) order by v.name)
          from public.product_variants v where v.product_id = p.id
        ), '[]'::jsonb)
      ) order by p.updated_at desc
    ) from public.products p
  ), '[]'::jsonb);
end;
$$;

create or replace function public.staff_save_product (
  p_product_code text,
  p_name text,
  p_product_sku text,
  p_category text,
  p_description text,
  p_publication_status text,
  p_image_url text,
  p_variants jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_product_id uuid;
  v_variant jsonb;
begin
  if not private.has_staff_role (array['owner', 'admin']) then
    raise exception 'Catalogue changes require owner or admin role'
      using errcode = '42501';
  end if;
  if nullif(trim(p_product_code), '') is null
     or nullif(trim(p_name), '') is null
     or p_publication_status not in ('draft', 'published', 'archived')
     or p_variants is null
     or jsonb_typeof(p_variants) <> 'array'
     or jsonb_array_length(p_variants) = 0 then
    raise exception 'Product details are incomplete';
  end if;

  insert into public.products
    (product_code, name, product_sku, division, category, description,
     publication_status, image_url, updated_at)
  values
    (trim(p_product_code), trim(p_name), coalesce(trim(p_product_sku), ''),
     'Creamery & Café', trim(p_category), coalesce(p_description, ''),
     p_publication_status, nullif(p_image_url, ''), now())
  on conflict (product_code) where product_code is not null
  do update set
    name = excluded.name,
    product_sku = excluded.product_sku,
    category = excluded.category,
    description = excluded.description,
    publication_status = excluded.publication_status,
    image_url = excluded.image_url,
    updated_at = now()
  returning id into v_product_id;

  for v_variant in select value from jsonb_array_elements(p_variants)
  loop
    if nullif(trim(v_variant->>'measurement'), '') is null
       or coalesce((v_variant->>'price')::numeric, -1) < 0
       or coalesce((v_variant->>'cost')::numeric, -1) < 0 then
      raise exception 'Each variant needs a measurement and valid prices';
    end if;
    insert into public.product_variants
      (product_id, name, measurement, sku, price_ngn, cost_ngn,
       availability, allow_preorder)
    values
      (v_product_id, trim(v_variant->>'measurement'),
       trim(v_variant->>'measurement'), nullif(trim(v_variant->>'sku'), ''),
       (v_variant->>'price')::bigint, (v_variant->>'cost')::bigint,
       coalesce(v_variant->>'availability', 'Available'),
       coalesce((v_variant->>'preorderEnabled')::boolean, false))
    on conflict (product_id, name) do update set
      measurement = excluded.measurement,
      sku = excluded.sku,
      price_ngn = excluded.price_ngn,
      cost_ngn = excluded.cost_ngn,
      availability = excluded.availability,
      allow_preorder = excluded.allow_preorder;
  end loop;

  update public.product_variants v
  set availability = 'Unavailable'
  where v.product_id = v_product_id
    and not exists (
      select 1 from jsonb_array_elements(p_variants) item
      where item->>'measurement' = v.name
    );
end;
$$;

create or replace function public.staff_archive_product (p_product_code text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.has_staff_role (array['owner', 'admin']) then
    raise exception 'Catalogue changes require owner or admin role'
      using errcode = '42501';
  end if;
  update public.products
  set publication_status = 'archived', updated_at = now()
  where product_code = p_product_code;
  if not found then raise exception 'Product not found'; end if;
end;
$$;

revoke all on function public.staff_catalogue_list () from public, anon;
revoke all on function public.staff_save_product (text, text, text, text, text, text, text, jsonb) from public, anon;
revoke all on function public.staff_archive_product (text) from public, anon;
grant execute on function public.staff_catalogue_list () to authenticated;
grant execute on function public.staff_save_product (text, text, text, text, text, text, text, jsonb) to authenticated;
grant execute on function public.staff_archive_product (text) to authenticated;
