-- FLEXwave: replace the category model with services and many-to-many project assignments.
-- Safe to run after the existing base schema. Existing categories are copied, not dropped.
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
insert into public.services (name, slug, description, sort_order)
select name, slug, description, sort_order from public.categories
on conflict (slug) do nothing;
create table if not exists public.product_services (
  product_id uuid not null references public.products(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (product_id, service_id)
);
-- Preserve existing product-to-category associations as initial service assignments.
insert into public.product_services(product_id, service_id)
select p.id, s.id from public.products p join public.categories c on c.id = p.category_id join public.services s on s.slug = c.slug
on conflict do nothing;
alter table public.services enable row level security;
alter table public.product_services enable row level security;
drop policy if exists "Public can read services" on public.services;
create policy "Public can read services" on public.services for select to anon, authenticated using (true);
drop policy if exists "Public can read product services" on public.product_services;
create policy "Public can read product services" on public.product_services for select to anon, authenticated using (true);
grant select on public.services, public.product_services to anon, authenticated;
grant select, insert, update, delete on public.services, public.product_services to service_role;
