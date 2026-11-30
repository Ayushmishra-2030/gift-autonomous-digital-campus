import React from 'react';
import {
  Activity,
  Building2,
  Calendar,
  CheckSquare,
  GraduationCap,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';

export const AdminDashboard: React.FC = () => {
  const { state, setActiveNav } = useCampus();

  const cards = [
    {
      label: 'Demo Students',
      value: state.students.length,
      icon: GraduationCap,
      nav: 'admin-students' as const,
    },
    {
      label: 'Demo Faculty',
      value: state.faculty.length,
      icon: Users,
      nav: 'admin-faculty' as const,
    },
    {
      label: 'Departments',
      value: state.departments.length,
      icon: Building2,
      nav: 'admin-academics' as const,
    },
    {
      label: 'Attendance Sessions',
      value: state.attendanceSessions.length,
      icon: CheckSquare,
      nav: 'admin-logs' as const,
    },
    {
      label: 'Events & Holidays',
      value: state.events.length,
      icon: Calendar,
      nav: 'admin-events' as const,
    },
    {
      label: 'Activity Logs',
      value: state.activityLogs.length,
      icon: Activity,
      nav: 'admin-logs' as const,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[#0B1E3B] p-6 text-white shadow-xs">
        <span className="rounded bg-white/15 px-2 py-0.5 text-[11px] font-semibold text-sky-200">
          LOCAL ADMIN DEMO CONSOLE
        </span>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">
          Campus Administration Overview
        </h1>
        <p className="mt-1 text-sm text-sky-100">
          Manage demonstration students, faculty, departments, timetables, events,
          resources, and local JSON/CSV data.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
        <span>
          <strong>Scope Notice:</strong> All modifications made in this Admin
          Dashboard are saved only in your browser&apos;s <code>localStorage</code> and
          do <strong>not</strong> update GIFT Autonomous&apos;s official CMS or ERP.
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.label}
              type="button"
              onClick={() => setActiveNav(c.nav)}
              className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-xs transition hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-700"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase">
                  {c.label}
                </span>
                <Icon className="h-4 w-4 text-blue-600" />
              </div>
              <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
                {c.value}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
