-- FLEXwave base schema + employee authentication/profile migration.
-- Safe to re-run on the existing website database.
create extension if not exists pgcrypto;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(), name text not null,
  slug text not null unique, description text not null default '',
  sort_order integer not null default 0, created_at timestamptz not null default now()
);
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null, slug text not null unique, description text not null default '',
  price text not null default '', image_url text not null default '', image_alt text not null default '',
  featured boolean not null default false, sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- Employee profile is linked 1:1 to Supabase Auth. Passwords are never stored here.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '', email text unique,
  employee_code text unique, phone text,
  role text not null default 'employee' check (role in ('admin','employee')),
  department text, designation text,
  monthly_salary numeric(12,2) check (monthly_salary is null or monthly_salary >= 0),
  joining_date date,
  is_active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
-- Bring forward profiles tables created from the earlier starter instructions.
alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists employee_code text;
alter table public.profiles add column if not exists phone text;
alter table public.profiles add column if not exists department text;
alter table public.profiles add column if not exists designation text;
alter table public.profiles add column if not exists monthly_salary numeric(12,2);
alter table public.profiles add column if not exists joining_date date;
alter table public.profiles add column if not exists is_active boolean not null default true;
alter table public.profiles add column if not exists created_at timestamptz not null default now();
alter table public.profiles add column if not exists updated_at timestamptz not null default now();

-- New Auth users automatically get an employee profile unless an admin promotes them.
create or replace function public.handle_new_auth_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), new.email, 'employee')
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
after insert on auth.users for each row execute procedure public.handle_new_auth_user();

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.profiles enable row level security;
drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories" on public.categories for select to anon, authenticated using (true);
drop policy if exists "Public can read products" on public.products;
create policy "Public can read products" on public.products for select to anon, authenticated using (true);
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile" on public.profiles for select to authenticated using (auth.uid() = id);

-- Explicit grants are separate from RLS policies.
grant usage on schema public to anon, authenticated, service_role;
grant select on public.categories, public.products to anon, authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.categories, public.products, public.profiles to service_role;

insert into public.categories (name, slug, description, sort_order)
values ('Automotive', 'automotive', 'Automotive branding projects', 0)
on conflict (slug) do nothing;
