import React from 'react';
import { Lock, Users } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { Badge } from '../common/Badge';

export const FacultyClassesView: React.FC<{ mode: 'profile' | 'classes' }> = ({
  mode,
}) => {
  const { state, currentFaculty } = useCampus();
  if (!currentFaculty) return null;

  if (mode === 'profile') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Faculty Profile
          </h1>
          <Badge variant="amber">DEMO PROFILE</Badge>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {currentFaculty.name}
          </h2>
          <p className="font-mono text-sm text-blue-700 dark:text-blue-400">
            {currentFaculty.facultyCode}
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {[
              { label: 'Designation', value: currentFaculty.designation },
              { label: 'Department', value: currentFaculty.department },
              { label: 'Specialization', value: currentFaculty.specialization },
              { label: 'Demo Email', value: currentFaculty.email },
            ].map((f) => (
              <div
                key={f.label}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/50"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase">
                    {f.label}
                  </span>
                  <Lock className="h-3.5 w-3.5 text-slate-400" />
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                  {f.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Assigned Classes &amp; Student Lists
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Class-wise demonstration student rosters for your assigned subjects.
        </p>
      </div>

      <div className="space-y-5">
        {currentFaculty.assignedClasses.map((cls) => {
          const students = state.students.filter(
            (s) => s.semester === cls.semester && s.section === cls.section
          );
          return (
            <section
              key={`${cls.semester}-${cls.section}-${cls.subjectCode}`}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-800/60">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    {cls.subjectCode} — {cls.subjectName}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {cls.semester} • Section {cls.section}
                  </p>
                </div>
                <Badge variant="blue">
                  <Users className="h-3 w-3" />
                  {students.length} Students
                </Badge>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {students.map((stu) => (
                  <div
                    key={stu.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm"
                  >
                    <span className="font-medium text-slate-900 dark:text-white">
                      {stu.name}
                    </span>
                    <span className="font-mono text-xs text-slate-500">
                      {stu.registrationNumber}
                    </span>
                  </div>
                ))}
                {students.length === 0 && (
                  <p className="px-5 py-4 text-xs text-slate-500">
                    No demonstration students enrolled in this section.
                  </p>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
