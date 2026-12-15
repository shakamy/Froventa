-- Public website enquiries and training applications are stored server-side.
create table public.academy_applications (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  full_name text not null check (length(trim(full_name)) between 1 and 120),
  email text not null check (length(trim(email)) <= 254),
  whatsapp text not null check (length(trim(whatsapp)) between 5 and 40),
  course text not null,
  message text not null default '',
  status text not null default 'Submitted' check (status in ('Submitted','Reviewed','Accepted','Declined','Withdrawn')),
  created_at timestamptz not null default now()
);

create table public.product_inquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  product_id uuid references public.products (id) on delete set null,
  product_name_snapshot text not null,
  division text not null check (division in ('Supplies','Equipment')),
  full_name text not null check (length(trim(full_name)) between 1 and 120),
  email text not null check (length(trim(email)) <= 254),
  whatsapp text not null check (length(trim(whatsapp)) between 5 and 40),
  requirements text not null default '',
  delivery_location text not null default '',
  status text not null default 'Submitted' check (status in ('Submitted','Reviewed','Quoted','Closed')),
  created_at timestamptz not null default now()
);

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (length(trim(email)) between 3 and 254),
  status text not null default 'Subscribed' check (status in ('Subscribed','Unsubscribed')),
  subscribed_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.academy_applications enable row level security;
alter table public.product_inquiries enable row level security;
alter table public.newsletter_subscribers enable row level security;
grant select on public.academy_applications, public.product_inquiries, public.newsletter_subscribers to authenticated;

create policy academy_applications_staff_read on public.academy_applications for select to authenticated
using (private.has_staff_role(array['owner','admin','orders']));
create policy product_inquiries_staff_read on public.product_inquiries for select to authenticated
using (private.has_staff_role(array['owner','admin','orders']));
create policy newsletter_staff_read on public.newsletter_subscribers for select to authenticated
using (private.has_staff_role(array['owner','admin','orders']));

create or replace function public.submit_academy_application(
  p_full_name text, p_email text, p_whatsapp text, p_course text, p_message text default ''
) returns text
language plpgsql security definer set search_path = '' as $$
declare v_reference text := 'ACA-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,10));
begin
  if length(trim(coalesce(p_full_name,''))) not between 1 and 120
     or length(trim(coalesce(p_email,''))) not between 3 and 254
     or position('@' in p_email) < 2
     or length(trim(coalesce(p_whatsapp,''))) not between 5 and 40
     or nullif(trim(p_course),'') is null then
    raise exception 'Complete the required application fields';
  end if;
  insert into public.academy_applications(reference,full_name,email,whatsapp,course,message)
  values(v_reference,trim(p_full_name),lower(trim(p_email)),trim(p_whatsapp),trim(p_course),coalesce(trim(p_message),''));
  return v_reference;
end;
$$;

create or replace function public.submit_product_inquiry(
  p_product_id uuid, p_product_name text, p_division text, p_full_name text,
  p_email text, p_whatsapp text, p_requirements text default '', p_delivery_location text default ''
) returns text
language plpgsql security definer set search_path = '' as $$
declare v_reference text := 'ENQ-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,10));
begin
  if p_division not in ('Supplies','Equipment')
     or length(trim(coalesce(p_product_name,''))) not between 1 and 160
     or length(trim(coalesce(p_full_name,''))) not between 1 and 120
     or length(trim(coalesce(p_email,''))) not between 3 and 254
     or position('@' in p_email) < 2
     or length(trim(coalesce(p_whatsapp,''))) not between 5 and 40 then
    raise exception 'Complete the required enquiry fields';
  end if;
  insert into public.product_inquiries(reference,product_id,product_name_snapshot,division,full_name,email,whatsapp,requirements,delivery_location)
  values(v_reference,p_product_id,trim(p_product_name),p_division,trim(p_full_name),lower(trim(p_email)),trim(p_whatsapp),coalesce(trim(p_requirements),''),coalesce(trim(p_delivery_location),''));
  return v_reference;
end;
$$;

create or replace function public.subscribe_newsletter(p_email text)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if length(trim(coalesce(p_email,''))) not between 3 and 254 or position('@' in p_email) < 2 then
    raise exception 'Enter a valid email address';
  end if;
  insert into public.newsletter_subscribers(email)
  values(lower(trim(p_email)))
  on conflict(email) do update set status='Subscribed', updated_at=now();
end;
$$;

revoke all on function public.submit_academy_application(text,text,text,text,text) from public;
revoke all on function public.submit_product_inquiry(uuid,text,text,text,text,text,text,text) from public;
revoke all on function public.subscribe_newsletter(text) from public;
grant execute on function public.submit_academy_application(text,text,text,text,text) to anon, authenticated;
grant execute on function public.submit_product_inquiry(uuid,text,text,text,text,text,text,text) to anon, authenticated;
grant execute on function public.subscribe_newsletter(text) to anon, authenticated;
