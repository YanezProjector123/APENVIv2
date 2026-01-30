-- Create tables
create table periods (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table students (
  id uuid default gen_random_uuid() primary key,
  period_id uuid references periods(id) on delete cascade not null,
  first_name text not null,
  last_name text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table periods enable row level security;
alter table students enable row level security;

-- Policies for periods
create policy "Users can view their own periods"
  on periods for select
  using (auth.uid() = user_id);

create policy "Users can insert their own periods"
  on periods for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own periods"
  on periods for update
  using (auth.uid() = user_id);

create policy "Users can delete their own periods"
  on periods for delete
  using (auth.uid() = user_id);

-- Policies for students
-- Students are accessible if they belong to a period owned by the user
create policy "Users can view students in their periods"
  on students for select
  using (
    exists (
      select 1 from periods
      where periods.id = students.period_id
      and periods.user_id = auth.uid()
    )
  );

create policy "Users can insert students in their periods"
  on students for insert
  with check (
    exists (
      select 1 from periods
      where periods.id = students.period_id
      and periods.user_id = auth.uid()
    )
  );

create policy "Users can update students in their periods"
  on students for update
  using (
    exists (
      select 1 from periods
      where periods.id = students.period_id
      and periods.user_id = auth.uid()
    )
  );

create policy "Users can delete students in their periods"
  on students for delete
  using (
    exists (
      select 1 from periods
      where periods.id = students.period_id
      and periods.user_id = auth.uid()
    )
  );
