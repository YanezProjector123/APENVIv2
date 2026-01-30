-- Run this in the Supabase SQL Editor (Dashboard → SQL Editor) to create tables and RLS.

-- Periods: one per class period, owned by the logged-in user
create table if not exists public.periods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

-- Students: first name + last name per period
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  period_id uuid not null references public.periods(id) on delete cascade,
  first_name text not null,
  last_name text not null,
  created_at timestamptz not null default now()
);

-- Row Level Security: users only see/edit their own data
alter table public.periods enable row level security;
alter table public.students enable row level security;

-- Periods: user can do everything on their own rows
create policy "Users can manage own periods"
  on public.periods for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Students: user can do everything on students in their periods
create policy "Users can manage students in own periods"
  on public.students for all
  using (
    exists (
      select 1 from public.periods p
      where p.id = students.period_id and p.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.periods p
      where p.id = students.period_id and p.user_id = auth.uid()
    )
  );

-- Optional: indexes for faster lookups
create index if not exists idx_periods_user_id on public.periods(user_id);
create index if not exists idx_students_period_id on public.students(period_id);
