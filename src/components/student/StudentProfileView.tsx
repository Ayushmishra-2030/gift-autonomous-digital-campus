import React from 'react';
import { Calendar, CheckSquare, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { Badge } from '../common/Badge';

export const StudentProfileView: React.FC = () => {
  const { currentStudent, setActiveNav } = useCampus();
  if (!currentStudent) return null;

  const readOnlyFields = [
    { label: 'Full Name', value: currentStudent.name },
    { label: 'Registration Number', value: currentStudent.registrationNumber },
    { label: 'Programme', value: currentStudent.programme },
    { label: 'Department', value: currentStudent.department },
    { label: 'Academic Year', value: currentStudent.academicYear },
    { label: 'Current Semester', value: currentStudent.semester },
    { label: 'Assigned Section', value: currentStudent.section },
    { label: 'Demo Email', value: currentStudent.email },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Student Profile
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Official academic identity fields are read-only and cannot be modified by
            students.
          </p>
        </div>
        <Badge variant="amber">DEMO PROFILE</Badge>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-5 border-b border-slate-100 pb-6 dark:border-slate-800">
          <div
            className={`flex h-20 w-20 items-center justify-center rounded-2xl text-2xl font-bold text-white shadow-xs ${currentStudent.avatarColor}`}
          >
            {currentStudent.avatarInitials}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {currentStudent.name}
            </h2>
            <p className="font-mono text-sm font-semibold text-blue-700 dark:text-blue-400">
              {currentStudent.registrationNumber}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge variant="navy">{currentStudent.programme}</Badge>
              <Badge variant="blue">{currentStudent.semester}</Badge>
              <Badge variant="slate">Section {currentStudent.section}</Badge>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {readOnlyFields.map((field) => (
            <div
              key={field.label}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/50"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase">
                  {field.label}
                </span>
                <Lock className="h-3.5 w-3.5 text-slate-400" aria-label="Read-only" />
              </div>
              <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                {field.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>
              Profile editing is disabled for student accounts to protect academic
              integrity.
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveNav('attendance')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <CheckSquare className="h-3.5 w-3.5" />
              Attendance Overview
            </button>
            <button
              type="button"
              onClick={() => setActiveNav('timetable')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E3B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-900 dark:bg-blue-600"
            >
              <Calendar className="h-3.5 w-3.5" />
              My Timetable
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <Mail className="h-4 w-4 text-blue-600" />
        <span>
          Need a correction in your official college records? Contact the Academic
          Section or log into the official GIFT CMS.
        </span>
      </div>
    </div>
  );
};
