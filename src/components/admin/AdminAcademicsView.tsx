import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { Badge } from '../common/Badge';
import { ConfirmModal } from '../common/ConfirmModal';

export const AdminAcademicsView: React.FC = () => {
  const { state, addDepartment, deleteDepartment } = useCampus();
  const [newDept, setNewDept] = useState('');
  const [deleteDept, setDeleteDept] = useState<string | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDept.trim()) return;
    addDepartment(newDept);
    setNewDept('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Departments, Semesters &amp; Timetables
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Manage academic departments and inspect local sample timetables.
        </p>
      </div>

      {/* Departments */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-3 text-base font-bold text-slate-900 dark:text-white">
          Departments ({state.departments.length})
        </h2>
        <form onSubmit={handleAdd} className="mb-4 flex gap-2">
          <input
            type="text"
            value={newDept}
            onChange={(e) => setNewDept(e.target.value)}
            placeholder="Add new department name..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
          <button
            type="submit"
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#0B1E3B] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900 dark:bg-blue-600"
          >
            <Plus className="h-4 w-4" /> Add
          </button>
        </form>
        <div className="grid gap-2 sm:grid-cols-2">
          {state.departments.map((dept) => (
            <div
              key={dept}
              className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2 text-sm dark:border-slate-800"
            >
              <span className="truncate font-medium">{dept}</span>
              <button
                type="button"
                onClick={() => setDeleteDept(dept)}
                className="text-rose-600 hover:text-rose-700"
                aria-label={`Delete ${dept}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Semesters */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-3 text-base font-bold text-slate-900 dark:text-white">
          Active Semesters
        </h2>
        <div className="flex flex-wrap gap-2">
          {state.semesters.map((sem) => (
            <Badge key={sem} variant="blue">
              {sem}
            </Badge>
          ))}
        </div>
      </div>

      {/* Sample Timetables */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-3 text-base font-bold text-slate-900 dark:text-white">
          Configured Local Sample Timetables ({state.timetables.length})
        </h2>
        <div className="space-y-2">
          {state.timetables.map((t) => (
            <div
              key={t.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 px-4 py-3 text-sm dark:border-slate-800"
            >
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">
                  {t.programme} • {t.semester} • Section {t.section}
                </p>
                <p className="text-xs text-slate-500">
                  {t.slots.length} periods • {t.sourceLabel}
                </p>
              </div>
              <Badge variant="amber">Sample</Badge>
            </div>
          ))}
        </div>
      </div>

      <ConfirmModal
        open={deleteDept !== null}
        title="Delete Department"
        message={`Remove "${deleteDept}" from the local demonstration list?`}
        confirmLabel="Delete"
        destructive
        onConfirm={() => {
          if (deleteDept) deleteDepartment(deleteDept);
          setDeleteDept(null);
        }}
        onCancel={() => setDeleteDept(null)}
      />
    </div>
  );
};
