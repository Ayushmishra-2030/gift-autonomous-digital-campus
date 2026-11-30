-- GIFT Autonomous Digital Campus — Supabase PostgreSQL Schema & RLS Policies
-- Run this script in the Supabase SQL Editor or via `supabase db push`.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. User Roles Enum & Table (Server/DB-enforced RBAC)
CREATE TYPE public.campus_role AS ENUM ('student', 'faculty', 'admin');

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_roles (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  role public.campus_role NOT NULL DEFAULT 'student',
  assigned_by UUID REFERENCES public.profiles(id),
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Helper functions for RLS (SECURITY DEFINER avoids recursive RLS evaluation)
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS public.campus_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.user_roles WHERE user_id = auth.uid();
$$;

-- 2. Academic Master Tables
CREATE TABLE IF NOT EXISTS public.departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE SET NULL,
  registration_number TEXT UNIQUE NOT NULL,
  department_id UUID NOT NULL REFERENCES public.departments(id),
  programme TEXT NOT NULL,
  academic_year TEXT NOT NULL,
  semester TEXT NOT NULL,
  section TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.faculty (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE SET NULL,
  faculty_code TEXT UNIQUE NOT NULL,
  designation TEXT NOT NULL,
  department_id UUID NOT NULL REFERENCES public.departments(id),
  specialization TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  department_id UUID NOT NULL REFERENCES public.departments(id),
  semester TEXT NOT NULL,
  is_lab BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS public.faculty_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  faculty_id UUID NOT NULL REFERENCES public.faculty(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  semester TEXT NOT NULL,
  section TEXT NOT NULL,
  UNIQUE (faculty_id, subject_id, semester, section)
);

CREATE TABLE IF NOT EXISTS public.timetables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  programme TEXT NOT NULL,
  semester TEXT NOT NULL,
  section TEXT NOT NULL,
  day_of_week TEXT NOT NULL CHECK (day_of_week IN ('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday')),
  time_range TEXT NOT NULL,
  subject_id UUID REFERENCES public.subjects(id),
  faculty_id UUID REFERENCES public.faculty(id),
  room TEXT NOT NULL,
  slot_type TEXT NOT NULL CHECK (slot_type IN ('theory','lab','break','free'))
);

CREATE TABLE IF NOT EXISTS public.attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_date DATE NOT NULL,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  faculty_id UUID NOT NULL REFERENCES public.faculty(id),
  semester TEXT NOT NULL,
  section TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('present','absent')),
  correction_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (session_date, student_id, subject_id)
);

CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  event_date DATE NOT NULL,
  event_time TEXT NOT NULL,
  venue TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.holidays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  holiday_date DATE NOT NULL,
  description TEXT,
  created_by UUID REFERENCES public.profiles(id)
);

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id),
  actor_role public.campus_role,
  action TEXT NOT NULL,
  details TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_students_sem_sec ON public.students(semester, section);
CREATE INDEX IF NOT EXISTS idx_attendance_student ON public.attendance(student_id, session_date);
CREATE INDEX IF NOT EXISTS idx_attendance_class ON public.attendance(semester, section, session_date);
CREATE INDEX IF NOT EXISTS idx_timetables_lookup ON public.timetables(programme, semester, section);
CREATE INDEX IF NOT EXISTS idx_events_date ON public.events(event_date);

-- Enable Row Level Security (RLS) on ALL tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faculty ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faculty_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timetables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.holidays ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- profiles: Users read own profile; Admin reads/manages all
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT USING (id = auth.uid() OR public.get_my_role() = 'admin');
CREATE POLICY "profiles_admin_all" ON public.profiles
  FOR ALL USING (public.get_my_role() = 'admin');

-- user_roles: Users can read their own role; only Admin can modify roles
CREATE POLICY "roles_select_own_or_admin" ON public.user_roles
  FOR SELECT USING (user_id = auth.uid() OR public.get_my_role() = 'admin');
CREATE POLICY "roles_admin_write" ON public.user_roles
  FOR ALL USING (public.get_my_role() = 'admin');

-- departments, subjects, timetables, events, holidays: Authenticated read; Admin write
CREATE POLICY "departments_read_auth" ON public.departments
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "departments_admin_write" ON public.departments
  FOR ALL USING (public.get_my_role() = 'admin');

CREATE POLICY "subjects_read_auth" ON public.subjects
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "subjects_admin_write" ON public.subjects
  FOR ALL USING (public.get_my_role() = 'admin');

CREATE POLICY "timetables_read_auth" ON public.timetables
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "timetables_admin_write" ON public.timetables
  FOR ALL USING (public.get_my_role() = 'admin');

CREATE POLICY "events_read_auth" ON public.events
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "events_admin_write" ON public.events
  FOR ALL USING (public.get_my_role() = 'admin');

CREATE POLICY "holidays_read_auth" ON public.holidays
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "holidays_admin_write" ON public.holidays
  FOR ALL USING (public.get_my_role() = 'admin');

-- students: Students see ONLY their own row; Faculty see students in their assigned classes; Admin sees/edits all
CREATE POLICY "students_select_scoped" ON public.students
  FOR SELECT USING (
    profile_id = auth.uid()
    OR public.get_my_role() = 'admin'
    OR (
      public.get_my_role() = 'faculty'
      AND EXISTS (
        SELECT 1 FROM public.faculty f
        JOIN public.faculty_assignments fa ON fa.faculty_id = f.id
        WHERE f.profile_id = auth.uid()
          AND fa.semester = students.semester
          AND fa.section = students.section
      )
    )
  );
CREATE POLICY "students_admin_write" ON public.students
  FOR ALL USING (public.get_my_role() = 'admin');

-- faculty & faculty_assignments: Authenticated read; Admin write
CREATE POLICY "faculty_read_auth" ON public.faculty
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "faculty_admin_write" ON public.faculty
  FOR ALL USING (public.get_my_role() = 'admin');

CREATE POLICY "faculty_assignments_read_auth" ON public.faculty_assignments
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "faculty_assignments_admin_write" ON public.faculty_assignments
  FOR ALL USING (public.get_my_role() = 'admin');

-- attendance:
-- Students: SELECT own attendance ONLY.
-- Faculty: SELECT/INSERT/UPDATE ONLY for their assigned classes & subjects.
-- Admin: Full access.
CREATE POLICY "attendance_select_scoped" ON public.attendance
  FOR SELECT USING (
    public.get_my_role() = 'admin'
    OR EXISTS (
      SELECT 1 FROM public.students s
      WHERE s.id = attendance.student_id AND s.profile_id = auth.uid()
    )
    OR (
      public.get_my_role() = 'faculty'
      AND EXISTS (
        SELECT 1 FROM public.faculty f
        JOIN public.faculty_assignments fa ON fa.faculty_id = f.id
        WHERE f.profile_id = auth.uid()
          AND fa.subject_id = attendance.subject_id
          AND fa.semester = attendance.semester
          AND fa.section = attendance.section
      )
    )
  );

CREATE POLICY "attendance_faculty_insert" ON public.attendance
  FOR INSERT WITH CHECK (
    public.get_my_role() = 'admin'
    OR (
      public.get_my_role() = 'faculty'
      AND EXISTS (
        SELECT 1 FROM public.faculty f
        JOIN public.faculty_assignments fa ON fa.faculty_id = f.id
        WHERE f.profile_id = auth.uid()
          AND f.id = attendance.faculty_id
          AND fa.subject_id = attendance.subject_id
          AND fa.semester = attendance.semester
          AND fa.section = attendance.section
      )
    )
  );

CREATE POLICY "attendance_faculty_update" ON public.attendance
  FOR UPDATE USING (
    public.get_my_role() = 'admin'
    OR (
      public.get_my_role() = 'faculty'
      AND EXISTS (
        SELECT 1 FROM public.faculty f
        JOIN public.faculty_assignments fa ON fa.faculty_id = f.id
        WHERE f.profile_id = auth.uid()
          AND f.id = attendance.faculty_id
          AND fa.subject_id = attendance.subject_id
          AND fa.semester = attendance.semester
          AND fa.section = attendance.section
      )
    )
  );

-- notifications: Recipient only or Admin
CREATE POLICY "notifications_own_or_admin" ON public.notifications
  FOR SELECT USING (recipient_id = auth.uid() OR public.get_my_role() = 'admin');
CREATE POLICY "notifications_update_own" ON public.notifications
  FOR UPDATE USING (recipient_id = auth.uid());

-- audit_logs: Admin read only; authenticated insert for own actor_id
CREATE POLICY "audit_logs_admin_read" ON public.audit_logs
  FOR SELECT USING (public.get_my_role() = 'admin');
CREATE POLICY "audit_logs_insert_own" ON public.audit_logs
  FOR INSERT WITH CHECK (actor_id = auth.uid());
