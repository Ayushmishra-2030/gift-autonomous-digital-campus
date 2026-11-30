import React from 'react';
import { ArrowRight, BookOpen, ClipboardList, ExternalLink, Users } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { Badge } from '../common/Badge';

export const FacultyDashboard: React.FC = () => {
  const { state, currentFaculty, setActiveNav } = useCampus();
  if (!currentFaculty) return null;

  const facultySessions = state.attendanceSessions.filter(
    (s) => s.facultyId === currentFaculty.id
  );

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[#0B1E3B] p-6 text-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="rounded bg-white/15 px-2 py-0.5 text-[11px] font-semibold text-sky-200">
              FACULTY DEMO PORTAL
            </span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight">
              {currentFaculty.name}
            </h1>
            <p className="mt-1 text-sm text-sky-100">
              {currentFaculty.designation} • {currentFaculty.department}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveNav('faculty-attendance')}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <ClipboardList className="h-4 w-4" />
            Mark Student Attendance
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">
              Assigned Classes
            </span>
            <BookOpen className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
            {currentFaculty.assignedClasses.length}
          </p>
          <button
            type="button"
            onClick={() => setActiveNav('faculty-classes')}
            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
          >
            View Class Rosters <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">
              Recorded Sessions (Demo)
            </span>
            <Users className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
            {facultySessions.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Stored locally in browser</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">
              Official Faculty Timetable
            </span>
            <Badge variant="green">Official</Badge>
          </div>
          <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-300">
            Access live teaching loads on GIFT&apos;s official faculty portal.
          </p>
          <a
            href="https://www.mytimetable.gift.edu.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
          >
            Open mytimetable.gift.edu.in
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Assigned Classes List */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">
          Your Assigned Demonstration Classes
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {currentFaculty.assignedClasses.map((cls) => (
            <div
              key={`${cls.semester}-${cls.section}-${cls.subjectCode}`}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50"
            >
              <div className="flex items-center justify-between">
                <Badge variant="navy">{cls.subjectCode}</Badge>
                <span className="text-xs font-semibold text-slate-500">
                  {cls.semester} • {cls.section}
                </span>
              </div>
              <p className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                {cls.subjectName}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
