import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { VERIFIED_PROGRAMMES, VERIFIED_SEMESTERS } from '../../data/officialGiftData';
import { Badge } from '../common/Badge';
import { ConfirmModal } from '../common/ConfirmModal';

export const AdminUsersView: React.FC<{ mode: 'students' | 'faculty' }> = ({
  mode,
}) => {
  const { state, addStudent, deleteStudent, addFaculty, deleteFaculty } = useCampus();
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(
    null
  );

  // Student form state
  const [stuName, setStuName] = useState('');
  const [stuReg, setStuReg] = useState('');
  const [stuDept, setStuDept] = useState(state.departments[0] ?? '');
  const [stuProg, setStuProg] = useState(VERIFIED_PROGRAMMES[0]);
  const [stuSem, setStuSem] = useState(VERIFIED_SEMESTERS[0]);
  const [stuSec, setStuSec] = useState('Kalam');

  // Faculty form state
  const [facName, setFacName] = useState('');
  const [facCode, setFacCode] = useState('');
  const [facDesig, setFacDesig] = useState('Assistant Professor');
  const [facDept, setFacDept] = useState(state.departments[0] ?? '');
  const [facSpec, setFacSpec] = useState('');

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stuName.trim() || !stuReg.trim()) return;
    const initials = stuName
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    addStudent({
      name: stuName,
      registrationNumber: stuReg,
      department: stuDept,
      programme: stuProg,
      academicYear: '2026-27 (Demo)',
      semester: stuSem,
      section: stuSec || 'Kalam',
      email: `${stuReg.toLowerCase()}@campus.example`,
      avatarInitials: initials || 'ST',
      avatarColor: 'bg-blue-700',
    });
    setStuName('');
    setStuReg('');
  };

  const handleAddFaculty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!facName.trim() || !facCode.trim()) return;
    addFaculty({
      name: facName,
      facultyCode: facCode,
      designation: facDesig,
      department: facDept,
      specialization: facSpec || 'Computer Science',
      email: `${facCode.toLowerCase()}@campus.example`,
      assignedClasses: [],
    });
    setFacName('');
    setFacCode('');
    setFacSpec('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {mode === 'students' ? 'Student Management' : 'Faculty Management'}
        </h1>
        <Badge variant="amber">LOCAL DEMO RECORDS</Badge>
      </div>

      {mode === 'students' ? (
        <>
          <form
            onSubmit={handleAddStudent}
            className="grid gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900"
          >
            <input
              type="text"
              required
              value={stuName}
              onChange={(e) => setStuName(e.target.value)}
              placeholder="Student Full Name"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="text"
              required
              value={stuReg}
              onChange={(e) => setStuReg(e.target.value)}
              placeholder="Demo Reg No (e.g. DEMO-2026-099)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <select
              value={stuDept}
              onChange={(e) => setStuDept(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {state.departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <select
              value={stuProg}
              onChange={(e) => setStuProg(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {VERIFIED_PROGRAMMES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <select
              value={stuSem}
              onChange={(e) => setStuSem(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {VERIFIED_SEMESTERS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <input
                type="text"
                value={stuSec}
                onChange={(e) => setStuSec(e.target.value)}
                placeholder="Section"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <button
                type="submit"
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#0B1E3B] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900 dark:bg-blue-600"
              >
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
          </form>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase dark:bg-slate-800/60">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Reg. No</th>
                  <th className="px-4 py-3">Semester &amp; Section</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {state.students.map((s) => (
                  <tr key={s.id}>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      {s.name}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{s.registrationNumber}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      {s.programme} • {s.semester} ({s.section})
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ id: s.id, name: s.name })}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <>
          <form
            onSubmit={handleAddFaculty}
            className="grid gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900"
          >
            <input
              type="text"
              required
              value={facName}
              onChange={(e) => setFacName(e.target.value)}
              placeholder="Faculty Full Name"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="text"
              required
              value={facCode}
              onChange={(e) => setFacCode(e.target.value)}
              placeholder="Demo Faculty ID"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="text"
              value={facDesig}
              onChange={(e) => setFacDesig(e.target.value)}
              placeholder="Designation"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <select
              value={facDept}
              onChange={(e) => setFacDept(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {state.departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={facSpec}
              onChange={(e) => setFacSpec(e.target.value)}
              placeholder="Specialization"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#0B1E3B] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900 dark:bg-blue-600"
            >
              <Plus className="h-4 w-4" /> Add Faculty
            </button>
          </form>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase dark:bg-slate-800/60">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Designation &amp; Dept</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {state.faculty.map((f) => (
                  <tr key={f.id}>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      {f.name}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{f.facultyCode}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      {f.designation} • {f.department}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ id: f.id, name: f.name })}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <ConfirmModal
        open={deleteTarget !== null}
        title="Confirm Deletion"
        message={`Remove demonstration record "${deleteTarget?.name}" from local storage?`}
        confirmLabel="Delete"
        destructive
        onConfirm={() => {
          if (deleteTarget) {
            if (mode === 'students') deleteStudent(deleteTarget.id);
            else deleteFaculty(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
