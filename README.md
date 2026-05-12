# Scholaris — School Management System

A **fullstack** school management dashboard built with **Next.js 15** (App Router + Server Components), **TypeScript**, **Tailwind CSS**, **Supabase** (Postgres + Auth + RLS), and **Paystack** for real fee payments.

Four role-based portals share one app:

- **Admin** — manage students, teachers, classes, subjects, fees, timetable; link new sign-ups to records
- **Teacher** — mark attendance, enter results, view assigned classes + timetable
- **Student** — view own attendance, results, timetable; pay fees online via Paystack
- **Parent** — read-only view of their child's progress; pay child's fees via Paystack

## Tech stack

| Layer    | Choice                                                            |
| -------- | ----------------------------------------------------------------- |
| Frontend | Next.js 15 (App Router, Server Components, Server Actions)        |
| UI       | Tailwind CSS, shadcn-style primitives, Radix UI, Lucide icons     |
| Backend  | Supabase — Postgres + Auth + RLS                                  |
| Payments | Paystack (Nigerian Naira, test mode by default)                   |
| Hosting  | Vercel (frontend) + Supabase Cloud (data)                         |

## Local setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Supabase project

1. Sign up at https://supabase.com → **New project**
2. Pick a region close to your users (e.g. West EU for Africa / Europe)
3. Wait ~2 minutes for provisioning

### 3. Run the SQL migrations in order

In your Supabase project's **SQL Editor**, run each file from `supabase/migrations/` in order:

1. `0001_init.sql` — schema + auth trigger
2. `0002_rls_policies.sql` — Row-Level Security policies
3. `0003_seed.sql` — demo data (classes, teachers, students, attendance, results, fees, timetable)
4. `0004_payment_reference.sql` — Paystack reference column

### 4. Configure environment variables

```bash
cp .env.local.example .env.local
```

Fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

PAYSTACK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_test_...
```

Get the Supabase keys from **Project Settings → API**. Get Paystack test keys from **paystack.com/dashboard/settings/developers**.

### 5. Turn off email confirmation (for development)

In Supabase: **Authentication → Sign In / Providers → Email** → toggle **Confirm email** OFF. Otherwise sign-ups can't sign in until they click an email link.

### 6. Create your first admin

The public signup form only allows student/teacher/parent roles (admins must be created by other admins). For the bootstrap admin, sign up at `/signup` normally then promote your account via SQL:

```sql
update profiles set role = 'admin' where email = 'you@example.com';
```

### 7. Run the app

```bash
npm run dev
```

Open http://localhost:3000.

## Deploy to Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
gh repo create scholaris --public --source=. --push
```

### 2. Import into Vercel

1. Go to https://vercel.com/new
2. Pick your GitHub repo → click **Import**
3. **Environment Variables** — paste all four keys from your `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `PAYSTACK_SECRET_KEY`
   - `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY`
4. Click **Deploy** → wait ~90 seconds → you get a `https://your-app.vercel.app` URL

### 3. Update Supabase + Paystack with the live URL

After deployment:

**Supabase** → Authentication → URL Configuration:
- **Site URL** → `https://your-app.vercel.app`
- **Redirect URLs** → add `https://your-app.vercel.app/reset-password`

**Paystack** → Settings → API Keys & Webhooks:
- **Webhook URL** → `https://your-app.vercel.app/api/paystack/webhook`

### 4. Going live with real money

When you're ready to take real payments:
- Generate **live** API keys in Paystack → replace the `_test_` keys in Vercel's env vars
- Redeploy

## How it works

### Auth
- Server Actions handle sign-in/up/out and password reset
- `middleware.ts` refreshes the Supabase session on every request
- Each role layout (`app/admin/layout.tsx`, etc.) calls `requireUser('admin')` server-side — Postgres RLS does the actual data scoping

### Data fetching
- Pages are async Server Components that call helpers from `lib/supabase/queries.ts`
- The SSR Supabase client forwards cookies so RLS sees the signed-in user automatically
- No client-side fetching — first paint contains real data

### Mutations
- Every mutation lives in `app/<role>/actions.ts` as a Server Action
- After updating, the action calls `revalidatePath()` to refresh affected routes

### Payments
- Student clicks **Pay now** → `startFeePayment` creates a Paystack transaction → user is redirected to Paystack's hosted checkout
- After paying, Paystack redirects back to `/payment/callback?reference=…` → server verifies the transaction via Paystack API → marks the fee paid
- The `/api/paystack/webhook` endpoint is a backup that runs even if the user closes their browser. It verifies the HMAC-SHA512 signature and is idempotent.

## Project structure

```
app/
  login/, signup/             Server-action auth + role-restricted signup
  forgot-password/, reset-password/  Password recovery flow
  profile/                    Edit name, change password (any role)
  search/                     Global search across students/teachers/classes
  admin/                      requireUser('admin')
    students/, teachers/, classes/, subjects/, fees/, timetable/, users/
    actions.ts                addStudent, addTeacher, addClass, addFee, etc.
  teacher/                    requireUser('teacher')
    actions.ts                saveAttendance, publishResults
  student/                    requireUser('student')
    actions.ts                startFeePayment, verifyAndMarkPaid
  parent/                     requireUser('parent')
  payment/callback/           Paystack return URL — verifies + marks paid
  api/paystack/webhook/       Server-to-server payment webhook

components/
  ui/                         Button, Card, Dialog, Table, Skeleton, BarChart…
  admin/                      Add/Edit/Delete dialogs for students, teachers, etc.
  student-views/              Views shared by Student and Parent portals
  dashboard-shell.tsx         Server-rendered sidebar + topbar layout
  sidebar.tsx, topbar.tsx, mobile-nav.tsx  Role-aware navigation
  timetable-grid.tsx, parent-child-banner.tsx

lib/
  supabase/
    server.ts                 SSR Supabase client
    client.ts                 Browser client
    auth.ts                   requireUser(), getOptionalUser()
    queries.ts                Typed data-access functions
  paystack.ts                 Paystack REST wrapper + webhook signature verifier
  types.ts                    Domain types
  utils.ts                    cn, formatCurrency (NGN), formatDate, initials

middleware.ts                 Refreshes Supabase session on every request

supabase/migrations/
  0001_init.sql               Schema + trigger to create profiles on signup
  0002_rls_policies.sql       Row-Level Security policies (per-role scoping)
  0003_seed.sql               Demo data
  0004_payment_reference.sql  Paystack reference column on fees
```

## Features

- **Auth** — email/password, server-rendered redirects, secure signup (admin role is gated)
- **Admin CRUD** — full create/edit/delete for students, teachers, classes, subjects, fees, timetable slots
- **Onboarding** — `/admin/users` shows every signup with link status; one-click linking to teacher/student/parent records
- **Attendance** — teachers pick a class + date, mark present/absent/late/excused, bulk "mark all present"
- **Results** — teachers enter scores; the grade computes live; published via server action
- **Fees** — admins issue invoices (single student / whole class / all students); students/parents pay via Paystack; CSV export
- **Timetable** — admin can add/remove weekly slots; teachers and students see their relevant view
- **Search** — top-bar search finds students, teachers, classes by name, roll number, subject
- **Profile** — every user can update their name + change password
- **Charts** — admin overview shows attendance-rate-by-class and fee-collection-by-status bar charts
- **RLS-first** — every query is scoped server-side by Postgres policies. Students only see their rows. Teachers only their classes. Parents only their children.

## License

MIT
