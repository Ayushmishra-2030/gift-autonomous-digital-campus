import React from 'react';
import { Code2, Cpu, GraduationCap, Layers, ShieldCheck, Target } from 'lucide-react';
import { Badge } from '../common/Badge';

const DEVELOPERS = [
  {
    name: 'Ayush Mishra',
    regNo: 'T202616865',
    department: 'Computer Science and Engineering (CSE)',
    programme: 'B.Tech',
    year: 'First Year',
    institution: 'GIFT Autonomous, Bhubaneswar',
    initials: 'AM',
  },
  {
    name: 'Omjad Prakash Pradhan',
    regNo: 'T202616805',
    department: 'Computer Science and Engineering (CSE)',
    programme: 'B.Tech',
    year: 'First Year',
    institution: 'GIFT Autonomous, Bhubaneswar',
    initials: 'OP',
  },
];

const TECH_STACK = [
  'HTML5',
  'Tailwind CSS',
  'TypeScript',
  'JavaScript (ES2020+)',
  'React 19',
  'Vite',
  'Lucide Icons',
  'Browser LocalStorage',
];

export const AboutProjectView: React.FC<{ onBack?: () => void }> = ({ onBack }) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            About This Project
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            GIFT Autonomous Digital Campus — Centralized Student, Faculty &amp;
            Academic Information Platform
          </p>
        </div>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="rounded-lg bg-[#0B1E3B] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900"
          >
            Back to Sign In
          </button>
        )}
      </div>

      {/* Developers Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-[#0B1E3B] dark:text-blue-400" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Designed and Developed By
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {DEVELOPERS.map((dev) => (
            <div
              key={dev.regNo}
              className="flex items-start gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-800/50"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0B1E3B] text-base font-bold text-white dark:bg-blue-600">
                {dev.initials}
              </div>
              <div className="min-w-0 space-y-1 text-sm">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {dev.name}
                </h3>
                <p className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-300">
                  Registration Number: {dev.regNo}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Department: {dev.department}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Programme: {dev.programme} • Academic Year: {dev.year}
                </p>
                <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
                  Institution: {dev.institution}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Project Details Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Target className="h-4 w-4 text-blue-600" />
            Project Objective
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            To unify fragmented college services—student timetables, faculty schedules,
            room allocations, attendance tracking, academic calendars, events, and
            official circulars—into one clean, responsive digital campus portal for GIFT
            Autonomous, Bhubaneswar.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Code2 className="h-4 w-4 text-blue-600" />
            Technologies Actually Used
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {TECH_STACK.map((tech) => (
              <Badge key={tech} variant="blue">
                {tech}
              </Badge>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Runs entirely client-side with localStorage persistence for demonstration—no
            external database required.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Layers className="h-4 w-4 text-blue-600" />
            Major Functionalities &amp; Approach
          </h3>
          <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-600 dark:text-slate-300">
            <li>Role-based Student, Faculty, and Admin demo experiences</li>
            <li>Weekly, Today, and Tomorrow timetable views with print support</li>
            <li>Subject-wise attendance analytics with &lt;75% threshold alerts</li>
            <li>Faculty attendance marking with duplicate prevention &amp; audit logs</li>
            <li>Admin CRUD, JSON/CSV export &amp; schema-validated JSON import</li>
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <ShieldCheck className="h-4 w-4 text-blue-600" />
            Security Considerations &amp; Future Scope
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            All external links validate <code>http/https</code> protocols with{' '}
            <code>rel=&quot;noopener noreferrer&quot;</code>, JSON imports strip
            prototype-pollution keys, and CSV exports neutralize formula injection.
            Future production deployment will integrate a server-side REST/GraphQL API,
            Argon2/bcrypt authentication, server-side RBAC, and official ERP sync.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <Cpu className="h-4 w-4 text-blue-600" />
        <span>
          Vision: <strong>One College. One Platform. Everything Connected.</strong>
        </span>
      </div>
    </div>
  );
};
