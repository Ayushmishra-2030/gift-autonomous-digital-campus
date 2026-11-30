import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCheck,
  CheckCircle2,
  History,
  Save,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { Badge } from '../common/Badge';
import { ConfirmModal } from '../common/ConfirmModal';

export const FacultyAttendanceView: React.FC = () => {
  const { state, currentFaculty, saveAttendanceSession } = useCampus();

  const assigned = currentFaculty?.assignedClasses ?? [];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [date, setDate] = useState('2026-12-01');
  const [records, setRecords] = useState<Record<string, 'present' | 'absent'>>({});
  const [correctionReason, setCorrectionReason] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const activeClass = assigned[selectedIdx];

  const classStudents = useMemo(() => {
    if (!activeClass) return [];
    return state.students.filter(
      (s) => s.semester === activeClass.semester && s.section === activeClass.section
    );
  }, [state.students, activeClass]);

  const existingSession = useMemo(() => {
    if (!activeClass) return undefined;
    const id = `${date}__${activeClass.semester}__${activeClass.section}__${activeClass.subjectCode}`;
    return state.attendanceSessions.find((s) => s.id === id);
  }, [state.attendanceSessions, activeClass, date]);

  useEffect(() => {
    const initial: Record<string, 'present' | 'absent'> = {};
    classStudents.forEach((stu) => {
      initial[stu.id] = existingSession?.records[stu.id] ?? 'present';
    });
    setRecords(initial);
    setFeedback(null);
  }, [classStudents, existingSession]);

  if (!currentFaculty) return null;

  const markAllPresent = () => {
    const next: Record<string, 'present' | 'absent'> = {};
    classStudents.forEach((s) => {
      next[s.id] = 'present';
    });
    setRecords(next);
  };

  const toggleStudent = (id: string, status: 'present' | 'absent') => {
    setRecords((prev) => ({ ...prev, [id]: status }));
  };

  const presentCount = Object.values(records).filter((v) => v === 'present').length;
  const absentCount = classStudents.length - presentCount;

  const handleConfirmSave = () => {
    if (!activeClass) return;
    const result = saveAttendanceSession({
      date,
      semester: activeClass.semester,
      section: activeClass.section,
      subjectCode: activeClass.subjectCode,
      subjectName: activeClass.subjectName,
      records,
      correctionReason: existingSession ? correctionReason : undefined,
    });
    setConfirmOpen(false);
    setFeedback({ ok: result.ok, text: result.message });
    if (result.ok) setCorrectionReason('');
  };

  const facultyHistory = state.attendanceSessions
    .filter((s) => s.facultyId === currentFaculty.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Student Attendance Management
          </h1>
          <Badge variant="amber">DEMO DATA • Local Only</Badge>
        </div>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Mark attendance for your assigned demonstration classes. Duplicate entries
          for the same date require an authorized correction reason.
        </p>
      </div>

      {/* Controls */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-500 uppercase">
              Assigned Class &amp; Subject
            </label>
            <select
              value={selectedIdx}
              onChange={(e) => setSelectedIdx(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {assigned.map((cls, i) => (
                <option key={`${cls.subjectCode}-${cls.section}`} value={i}>
                  {cls.semester} • {cls.section} — {cls.subjectCode} ({cls.subjectName})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-500 uppercase">
              Session Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
        </div>

        {existingSession && (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
            <p className="font-semibold">
              An attendance record already exists for {date}. To update it, enter an
              authorized correction reason below:
            </p>
            <input
              type="text"
              value={correctionReason}
              onChange={(e) => setCorrectionReason(e.target.value)}
              placeholder="e.g., Late arrival adjustment for DEMO-2026-CSE-014"
              className="mt-2 w-full rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-sm text-slate-900 dark:border-amber-800 dark:bg-slate-900 dark:text-white"
            />
          </div>
        )}
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border p-3.5 text-sm font-medium ${
            feedback.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
              : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200'
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Student Roster */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Student Roster ({classStudents.length} Students)
            </h2>
            <p className="text-xs text-slate-500">
              Present: {presentCount} • Absent: {absentCount}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={markAllPresent}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <CheckCheck className="h-3.5 w-3.5 text-emerald-600" />
              Mark All Present
            </button>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              disabled={classStudents.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E3B] px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-900 disabled:opacity-50 dark:bg-blue-600"
            >
              <Save className="h-3.5 w-3.5" />
              {existingSession ? 'Update Attendance' : 'Save Attendance'}
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {classStudents.map((stu) => {
            const status = records[stu.id] ?? 'present';
            return (
              <div
                key={stu.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {stu.name}
                  </p>
                  <p className="font-mono text-xs text-slate-500">
                    {stu.registrationNumber}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => toggleStudent(stu.id, 'present')}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                      status === 'present'
                        ? 'bg-emerald-600 text-white'
                        : 'border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    Present
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleStudent(stu.id, 'absent')}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                      status === 'absent'
                        ? 'bg-rose-600 text-white'
                        : 'border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    Absent
                  </button>
                </div>
              </div>
            );
          })}
          {classStudents.length === 0 && (
            <p className="px-5 py-6 text-center text-sm text-slate-500">
              No demonstration students found in {activeClass?.semester} —{' '}
              {activeClass?.section}.
            </p>
          )}
        </div>
      </div>

      {/* Attendance History & Correction Log */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center gap-2">
          <History className="h-4 w-4 text-blue-600" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Attendance History &amp; Correction Log
          </h2>
        </div>
        <div className="space-y-2.5">
          {facultyHistory.map((sess) => {
            const p = Object.values(sess.records).filter((v) => v === 'present').length;
            const t = Object.values(sess.records).length;
            return (
              <div
                key={sess.id}
                className="rounded-lg border border-slate-100 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/50"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {sess.date} • {sess.subjectCode} ({sess.semester} - {sess.section})
                  </span>
                  <Badge variant="blue">
                    {p}/{t} Present
                  </Badge>
                </div>
                {sess.corrections.length > 0 && (
                  <div className="mt-2 space-y-1 border-t border-slate-200 pt-1.5 text-[11px] text-amber-800 dark:border-slate-700 dark:text-amber-300">
                    {sess.corrections.map((c, idx) => (
                      <p key={idx}>
                        Correction ({c.timestamp.slice(0, 10)}): {c.reason} (
                        {c.changesCount} updated)
                      </p>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <ConfirmModal
        open={confirmOpen}
        title="Confirm Demo Attendance Submission"
        message={`Save attendance for ${activeClass?.subjectCode} (${activeClass?.semester} - ${activeClass?.section}) on ${date}? Summary: ${presentCount} Present, ${absentCount} Absent.`}
        confirmLabel={existingSession ? 'Update Record' : 'Save Record'}
        onConfirm={handleConfirmSave}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};
