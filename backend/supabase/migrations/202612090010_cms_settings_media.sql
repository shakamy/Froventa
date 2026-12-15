-- Server backed CMS settings and media metadata. Binary files live in Supabase Storage.
create table if not exists public.cms_settings (
  setting_key text primary key,
  setting_value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

alter table public.cms_settings enable row level security;
revoke all on public.cms_settings from anon, authenticated;

create table if not exists public.cms_media_assets (
  id uuid primary key default gen_random_uuid(),
  object_path text not null unique,
  file_name text not null,
  content_type text not null,
  byte_size bigint not null check (byte_size > 0),
  alt_text text not null default '',
  uploaded_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);

alter table public.cms_media_assets enable row level security;
revoke all on public.cms_media_assets from anon, authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('froventa-media','froventa-media',true,1572864,array['image/jpeg','image/png','image/webp','image/gif','image/svg+xml','application/pdf'])
on conflict (id) do update set public=true, file_size_limit=1572864,
  allowed_mime_types=array['image/jpeg','image/png','image/webp','image/gif','image/svg+xml','application/pdf'];

drop policy if exists froventa_media_staff_insert on storage.objects;
create policy froventa_media_staff_insert on storage.objects for insert to authenticated
with check (bucket_id='froventa-media' and private.has_staff_role(array['owner','admin']));
drop policy if exists froventa_media_staff_delete on storage.objects;
create policy froventa_media_staff_delete on storage.objects for delete to authenticated
using (bucket_id='froventa-media' and private.has_staff_role(array['owner','admin']));
drop policy if exists froventa_media_public_read on storage.objects;
create policy froventa_media_public_read on storage.objects for select to anon, authenticated
using (bucket_id='froventa-media');

create or replace function public.staff_cms_get_settings(p_keys text[])
returns jsonb language plpgsql security definer set search_path='' as $$
begin
  if not private.has_staff_role(array['owner','admin']) then raise exception 'Administrator access required' using errcode='42501'; end if;
  return coalesce((select jsonb_object_agg(setting_key,setting_value) from public.cms_settings where setting_key=any(p_keys)),'{}'::jsonb);
end; $$;

create or replace function public.staff_cms_save_settings(p_values jsonb)
returns void language plpgsql security definer set search_path='' as $$
declare v_key text; v_value jsonb;
begin
  if not private.has_staff_role(array['owner','admin']) then raise exception 'Administrator access required' using errcode='42501'; end if;
  if jsonb_typeof(p_values) <> 'object' then raise exception 'Settings must be an object'; end if;
  for v_key,v_value in select key,value from jsonb_each(p_values) loop
    if v_key not in ('delivery','general','website','payment_accounts') then raise exception 'Unsupported setting key: %',v_key; end if;
    insert into public.cms_settings(setting_key,setting_value,updated_by) values(v_key,v_value,auth.uid())
      on conflict(setting_key) do update set setting_value=excluded.setting_value,updated_at=now(),updated_by=auth.uid();
  end loop;
end; $$;

create or replace function public.staff_cms_media_list()
returns jsonb language plpgsql security definer set search_path='' as $$
begin
  if not private.has_staff_role(array['owner','admin']) then raise exception 'Administrator access required' using errcode='42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id',id,'path',object_path,'name',file_name,'type',content_type,'size',byte_size,'alt',alt_text,'created_at',created_at) order by created_at desc) from public.cms_media_assets),'[]'::jsonb);
end; $$;

create or replace function public.staff_cms_media_add(p_path text,p_name text,p_type text,p_size bigint,p_alt text default '')
returns uuid language plpgsql security definer set search_path='' as $$
declare v_id uuid;
begin
  if not private.has_staff_role(array['owner','admin']) then raise exception 'Administrator access required' using errcode='42501'; end if;
  if p_path !~ '^[0-9a-f-]{36}/[A-Za-z0-9._-]+$' or p_size <= 0 or p_size > 1572864 then raise exception 'Invalid media file'; end if;
  insert into public.cms_media_assets(object_path,file_name,content_type,byte_size,alt_text,uploaded_by)
  values(p_path,left(p_name,255),p_type,p_size,left(coalesce(p_alt,''),500),auth.uid()) returning id into v_id;
  return v_id;
end; $$;

create or replace function public.staff_cms_media_update(p_id uuid,p_alt text)
returns void language plpgsql security definer set search_path='' as $$
begin
  if not private.has_staff_role(array['owner','admin']) then raise exception 'Administrator access required' using errcode='42501'; end if;
  update public.cms_media_assets set alt_text=left(coalesce(p_alt,''),500) where id=p_id;
  if not found then raise exception 'Media record not found'; end if;
end; $$;

create or replace function public.staff_cms_media_delete(p_id uuid)
returns text language plpgsql security definer set search_path='' as $$
declare v_path text;
begin
  if not private.has_staff_role(array['owner','admin']) then raise exception 'Administrator access required' using errcode='42501'; end if;
  delete from public.cms_media_assets where id=p_id returning object_path into v_path;
  if v_path is null then raise exception 'Media record not found'; end if;
  return v_path;
end; $$;

revoke all on function public.staff_cms_get_settings(text[]) from public,anon;
revoke all on function public.staff_cms_save_settings(jsonb) from public,anon;
revoke all on function public.staff_cms_media_list() from public,anon;
revoke all on function public.staff_cms_media_add(text,text,text,bigint,text) from public,anon;
revoke all on function public.staff_cms_media_update(uuid,text) from public,anon;
revoke all on function public.staff_cms_media_delete(uuid) from public,anon;
grant execute on function public.staff_cms_get_settings(text[]) to authenticated;
grant execute on function public.staff_cms_save_settings(jsonb) to authenticated;
grant execute on function public.staff_cms_media_list() to authenticated;
grant execute on function public.staff_cms_media_add(text,text,text,bigint,text) to authenticated;
grant execute on function public.staff_cms_media_update(uuid,text) to authenticated;
grant execute on function public.staff_cms_media_delete(uuid) to authenticated;
