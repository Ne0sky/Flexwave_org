# FLEXwave — Next.js website, portfolio CMS and employee portal

A Next.js 15 application for the FLEXwave public design/printing agency website, portfolio CMS, employee accounts, GPS attendance and admin-reviewed payroll adjustments.

## Requirements
- Node.js 20.9+
- Supabase project
- Cloudinary account for image uploads
- Resend account and verified sender domain for contact emails

## 1. Install and run

```bash
npm install
cp .env.example .env.local
npm run dev
```

On Windows PowerShell: `Copy-Item .env.example .env.local`.

Routes:
- `/` — public agency website
- `/login` — admin login
- `/admin` — existing portfolio CMS (categories/products/images)
- `/admin/employees` — employee account management
- `/admin/attendance` — office settings, attendance overview and payroll adjustment approvals
- `/employee-login` — employee login
- `/employee_dashboard` — employee attendance portal

## 2. Environment variables

Set these in `.env.local` and Vercel Project → Settings → Environment Variables:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxx
SUPABASE_SECRET_KEY=sb_secret_xxxxx

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=

RESEND_API_KEY=re_xxxxx
CONTACT_FROM_EMAIL=FLEXwave Website <website@your-verified-domain.com>
```

Legacy Supabase key names are supported too: `NEXT_PUBLIC_SUPABASE_ANON_KEY` and server-only `SUPABASE_SERVICE_ROLE_KEY`. Never expose the secret/service-role key in a `NEXT_PUBLIC_` variable or commit `.env.local`.

## 3. Apply Supabase SQL (in this order)

1. Supabase → SQL Editor → New Query.
2. Run the complete `supabase/schema.sql` file (if it has not already been run).
3. Run the complete `supabase/attendance-migration.sql` file.
4. Confirm the tables `profiles`, `attendance_policies`, `attendance_records`, `holidays` and `payroll_adjustments` exist.

The attendance migration is additive. It does not drop or replace the existing `categories`, `products` or `profiles` data. It creates a default attendance policy row with no office coordinates; an admin must configure the real office location before employees can check in.

## 4. Create/promote the first admin

1. Supabase → Authentication → Users → Add User.
2. Create the admin using a strong password and confirm the user.
3. The profile trigger creates a `profiles` row with the default `employee` role.
4. Promote that exact account in SQL Editor:

```sql
INSERT INTO public.profiles (id, full_name, email, role)
SELECT id, coalesce(raw_user_meta_data ->> 'full_name', 'Flexwave Admin'), email, 'admin'
FROM auth.users
WHERE email = 'YOUR_ADMIN_EMAIL'
ON CONFLICT (id) DO UPDATE
SET role = 'admin', email = excluded.email, updated_at = now();
```

5. Sign in at `/login`.

Keep at least one active admin account. Never allow employees to update their own role or active flag.

## 5. Add employees

1. Sign in as admin and open `/admin/employees`.
2. Enter employee name, unique employee ID, email, temporary password (10+ characters), optional phone/department/designation/joining date, and monthly salary.
3. Give the temporary password to the employee using a secure channel. Ask them to change it after first login; a self-service password-change screen can be added later.
4. Employees sign in at `/employee-login`.

Only admins can create, activate or deactivate employee accounts. The API checks the authenticated admin role before using Supabase Admin Auth APIs.

## 6. Configure attendance

1. Sign in as admin and open `/admin/attendance`.
2. Set office latitude and longitude. Use **Use my current location** while physically at the office, or enter verified coordinates manually.
3. Set the geofence radius, shared shift start/end, grace period, timezone and working days.
4. The default timezone is `Asia/Kolkata`, the default schedule is Monday–Saturday, the default shift is 09:00–18:00, the grace period is 10 minutes and the salary divisor is 26. Confirm these values with the business before going live.
5. Employees open `/employee_dashboard`, allow precise browser location, and use Check in / Check out while within the configured radius.
6. Admins select a date in the attendance table. Employees without a check-in can be marked absent. Absence creates a proposed one-day salary adjustment for review.

The server calculates distance with the Haversine formula and rejects location accuracy worse than 100 metres. The app stores check-in/check-out coordinates, accuracy, distance, timestamps and late minutes. Browser GPS can be spoofed or manipulated; it is not tamper-proof proof of physical presence. For stronger assurance, add rotating office QR codes, device controls or a managed attendance terminal.

## 7. Late and payroll policy

- An employee is marked late when check-in is later than shift start plus the configured grace period.
- Three consecutive *scheduled working days* marked late create one proposed one-day salary adjustment.
- The daily rate is monthly salary divided by the configured salary divisor (default 26).
- Admin-marked absence also creates a proposed one-day adjustment.
- All deductions remain **pending** until an admin approves or rejects them under `/admin/attendance`.
- The app does not run payroll, transfer money or automatically deduct wages. Confirm applicable employment law, holidays, leave and payroll rules with your payroll/accounting adviser before using deductions in real payroll.

The `holidays` table is available for holiday exclusions. Add holidays using Supabase Table Editor or SQL. For example:

```sql
insert into public.holidays (holiday_date, name)
values ('2026-12-25', 'Christmas')
on conflict (holiday_date) do nothing;
```

## 8. Security notes

- Supabase Auth owns credentials and sessions; passwords are never stored in `profiles`.
- `profiles.role` is the application role. RLS protects profile and attendance reads.
- All privileged employee, attendance and payroll actions run through Next.js server routes and the server-only Supabase secret key.
- Never put the secret key in a `NEXT_PUBLIC_` variable or browser code.
- The admin UI is not the security boundary; every protected page/API checks the server-side session and role.
- The browser's geolocation API requires HTTPS in production (Vercel provides HTTPS).
- Configure rate limiting and audit logging before large-scale production use.

## 9. Existing website and CMS

The public content and sections remain in place, with a refreshed creative-agency visual system using the supplied FLEXwave logo. Portfolio category/product management and Cloudinary uploads are retained. Portfolio images use Next.js Image and lazy loading (hero imagery is prioritized). The contact form continues to use the configured Resend integration.

## 10. Deploy to Vercel

1. Push the project to GitHub and import it into Vercel.
2. Add all environment variables for Production (and Preview/Development if required).
3. Deploy. Redeploy whenever environment variables change.
4. Run `npm run build` locally and test: public website, admin login, category/product CRUD, Cloudinary uploads, employee creation/login, GPS check-in/out, admin attendance, absence marking and payroll review.
5. Ensure the office coordinates, schedule, timezone, salary divisor, legal policy and holiday calendar are correct before inviting employees.

## 11. Known scope limits

This version implements daily check-in/check-out, location-radius checks, late detection, a three-consecutive-working-day late trigger, admin absence marking, attendance history and approval/rejection of proposed adjustments. It does not yet include employee leave requests, automated end-of-day absent marking, monthly payroll exports, a full audit log, tamper-resistant device attestation or statutory payroll calculations. Add these only after the company confirms its actual policies.

## Supabase configuration (required on Vercel)
In Vercel → Project → Settings → Environment Variables, set these for Production (and Preview if needed):
- `NEXT_PUBLIC_SUPABASE_URL`: Supabase → Project Settings → API → Project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase → Project Settings → API → anon/public key (or use `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`)
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase → Project Settings → API → service_role key (server only; never prefix with NEXT_PUBLIC_)
After adding/changing variables, redeploy the project. Do not commit `.env.local` or expose the service role key.

## Switch Categories to Services
After running your existing `supabase/schema.sql` and `supabase/attendance-migration.sql`, run `supabase/services-migration.sql` in Supabase SQL Editor. It creates the services table and product_services join table and copies existing categories and their product associations. Existing categories are left in place as a backup; the new dashboard and storefront use Services.

In Admin → Services, create the services you offer. In Products & images, select one or more services for each uploaded project. A project can appear in multiple service galleries.


## Latest visual update (November 2026)
- The About section now introduces both Samir Dey (Founder) and Annapurna Dey (Proprietor) as the people who lead FLEXwave together.
- Added `public/annapurna-dey-bw.jpg`, a monochrome treatment of the portrait supplied by the business.
- Added responsive layouts for admin navigation, service/product forms, data tables, employee dashboard, attendance cards and small-screen login.
- Admin tables remain horizontally scrollable on narrow screens so columns and actions are not clipped.
