-- FLEXwave attendance + payroll workflow. Safe to run after schema.sql.
-- Configure the real office coordinates and work hours in Admin > Attendance settings.

create table if not exists public.attendance_policies (
  id integer primary key default 1 check (id = 1),
  office_latitude double precision,
  office_longitude double precision,
  radius_meters integer not null default 150 check (radius_meters between 25 and 2000),
  work_start_time time not null default '09:00',
  work_end_time time not null default '18:00',
  grace_period_minutes integer not null default 10 check (grace_period_minutes between 0 and 180),
  timezone text not null default 'Asia/Kolkata',
  working_days integer[] not null default array[1,2,3,4,5,6], -- ISO weekdays: Mon=1 ... Sun=7
  salary_divisor integer not null default 26 check (salary_divisor between 1 and 31),
  updated_at timestamptz not null default now()
);
insert into public.attendance_policies (id) values (1) on conflict (id) do nothing;

create table if not exists public.holidays (
  id uuid primary key default gen_random_uuid(),
  holiday_date date not null unique,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.profiles(id) on delete restrict,
  attendance_date date not null,
  status text not null check (status in ('present','late','absent','leave')),
  check_in_at timestamptz,
  check_out_at timestamptz,
  check_in_latitude double precision,
  check_in_longitude double precision,
  check_in_accuracy_meters double precision,
  check_out_latitude double precision,
  check_out_longitude double precision,
  check_out_accuracy_meters double precision,
  distance_from_office_meters double precision,
  late_minutes integer not null default 0,
  source text not null default 'gps' check (source in ('gps','admin')),
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(employee_id, attendance_date)
);

create table if not exists public.payroll_adjustments (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.profiles(id) on delete restrict,
  attendance_record_id uuid references public.attendance_records(id) on delete set null,
  adjustment_date date not null,
  adjustment_type text not null check (adjustment_type in ('late_streak','absence','manual')),
  amount numeric(12,2) not null check (amount >= 0),
  reason text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected','paid')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique(employee_id, adjustment_date, adjustment_type)
);

alter table public.attendance_policies enable row level security;
alter table public.holidays enable row level security;
alter table public.attendance_records enable row level security;
alter table public.payroll_adjustments enable row level security;

-- The application accesses these tables through authenticated Next.js server routes
-- using the server-only Supabase secret key. No browser-side write policies are added.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.attendance_policies, public.holidays,
  public.attendance_records, public.payroll_adjustments to service_role;
grant all on public.attendance_policies, public.holidays,
  public.attendance_records, public.payroll_adjustments to service_role;
grant select on public.attendance_records, public.payroll_adjustments to authenticated;

-- Employees may only read their own attendance/payroll rows if the client later queries directly.
drop policy if exists "Employees read own attendance" on public.attendance_records;
create policy "Employees read own attendance" on public.attendance_records
  for select to authenticated using (auth.uid() = employee_id);
drop policy if exists "Employees read own payroll adjustments" on public.payroll_adjustments;
create policy "Employees read own payroll adjustments" on public.payroll_adjustments
  for select to authenticated using (auth.uid() = employee_id);

create index if not exists attendance_records_date_idx on public.attendance_records(attendance_date desc);
create index if not exists attendance_records_employee_date_idx on public.attendance_records(employee_id, attendance_date desc);
create index if not exists payroll_adjustments_status_idx on public.payroll_adjustments(status, created_at desc);
