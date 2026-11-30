# Supabase Setup Guide — GIFT Autonomous Digital Campus

The application is pre-integrated with `@supabase/supabase-js` in dual-mode:
- **Without environment variables:** Runs seamlessly in **Local Demo Mode** (`localStorage`).
- **With environment variables:** Enables **Live Supabase Auth** (email/password login, password reset, session persistence, and database-enforced RBAC).

---

## 1. Create a Supabase Project

1. Sign in to [Supabase](https://supabase.com/) and create a new project.
2. Open **Project Settings → API** and copy:
   - **Project URL** (`VITE_SUPABASE_URL`)
   - **anon / public key** (`VITE_SUPABASE_ANON_KEY`)
3. **Never** expose the `service_role` key in frontend code or `VITE_*` variables.

## 2. Apply Database Schema & RLS Policies

1. Open **SQL Editor** in your Supabase Dashboard.
2. Paste and run the contents of `supabase/migrations/001_initial_schema.sql`.
3. Verify that all 13 tables (`profiles`, `user_roles`, `departments`, `students`, `faculty`, `subjects`, `faculty_assignments`, `timetables`, `attendance`, `events`, `holidays`, `notifications`, `audit_logs`) have **RLS Enabled**.

## 3. Configure Environment Variables

Copy `.env.example` to `.env.local` for local testing:

```bash
cp .env.example .env.local
```

Fill in:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-publishable-anon-key
```

For production, add the same two variables in **Vercel → Settings → Environment Variables**.

## 4. Provision Initial Users & Roles

1. Create users in **Authentication → Users** (or enable email signup).
2. Insert corresponding rows into `public.profiles` and `public.user_roles` (`'student'`, `'faculty'`, or `'admin'`).
3. Students and faculty will automatically receive scoped access enforced by PostgreSQL Row Level Security.
