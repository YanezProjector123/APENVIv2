# AP Environmental Participation

Mobile-friendly web app for tracking class periods and student names. Built for iPhone (e.g. iPhone 16) with Supabase for auth and database.

## Features

- **Login** – First screen; sign in or sign up with email/password (Supabase Auth).
- **Dashboard** – After login, quick access to periods.
- **Periods** – Add different period types (e.g. Period 1–8 or custom names).
- **Period detail** – Add students with **First name** and **Last name**.

## Setup

### 1. Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. In the **SQL Editor**, run the contents of `supabase/schema.sql` to create `periods` and `students` and enable Row Level Security.
3. In **Authentication → Providers**, ensure Email is enabled. Turn off “Confirm email” if you want immediate login without verification.

### 2. Env variables

Copy `.env.example` to `.env` and set:

- `VITE_SUPABASE_URL` – Project URL (Settings → API).
- `VITE_SUPABASE_ANON_KEY` – Anon/public key (Settings → API).

### 3. Install and run

```bash
npm install
npm run dev
```

Open the URL shown (e.g. `http://localhost:5173`) on your phone or in a narrow viewport to test the mobile layout.

## Tech

- **Vite + React + TypeScript**
- **Supabase** – Auth + Postgres (`periods`, `students`)
- **Tailwind CSS** – Mobile-first, safe-area insets for notched devices
- **React Router** – Login, Dashboard, Periods, Period detail

## Database

- **periods** – `id`, `user_id`, `name`, `created_at`
- **students** – `id`, `period_id`, `first_name`, `last_name`, `created_at`

RLS ensures each user only sees and edits their own periods and the students in those periods.
