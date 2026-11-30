import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Download } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { escapeCsvCell } from '../../utils/security';
import { Badge } from '../common/Badge';

export const StudentAttendanceView: React.FC = () => {
  const { state, currentStudent } = useCampus();
  const [monthFilter, setMonthFilter] = useState<string>('all');

  const studentSessions = useMemo(() => {
    if (!currentStudent) return [];
    return state.attendanceSessions
      .filter(
        (s) =>
          s.semester === currentStudent.semester &&
          s.section === currentStudent.section &&
          s.records[currentStudent.id] !== undefined
      )
      .filter((s) =>
        monthFilter === 'all' ? true : s.date.startsWith(monthFilter)
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [state.attendanceSessions, currentStudent, monthFilter]);

  const availableMonths = useMemo(() => {
    if (!currentStudent) return [];
    const set = new Set<string>();
    state.attendanceSessions.forEach((s) => {
      if (
        s.semester === currentStudent.semester &&
        s.section === currentStudent.section &&
        s.records[currentStudent.id]
      ) {
        set.add(s.date.slice(0, 7));
      }
    });
    return Array.from(set).sort().reverse();
  }, [state.attendanceSessions, currentStudent]);

  const summary = useMemo(() => {
    if (!currentStudent) {
      return { total: 0, present: 0, absent: 0, pct: 0, subjects: [] as Array<{ code: string; name: string; present: number; total: number; pct: number }> };
    }
    let total = 0;
    let present = 0;
    const map = new Map<string, { name: string; present: number; total: number }>();

    studentSessions.forEach((sess) => {
      const status = sess.records[currentStudent.id];
      total += 1;
      if (status === 'present') present += 1;
      const cur = map.get(sess.subjectCode) ?? {
        name: sess.subjectName,
        present: 0,
        total: 0,
      };
      cur.total += 1;
      if (status === 'present') cur.present += 1;
      map.set(sess.subjectCode, cur);
    });

    const subjects = Array.from(map.entries()).map(([code, val]) => ({
      code,
      name: val.name,
      present: val.present,
      total: val.total,
      pct: val.total > 0 ? Math.round((val.present / val.total) * 100) : 0,
    }));

    return {
      total,
      present,
      absent: total - present,
      pct: total > 0 ? Math.round((present / total) * 100) : 0,
      subjects,
    };
  }, [studentSessions, currentStudent]);

  const handleDownloadCsv = () => {
    if (!currentStudent) return;
    const headers = ['Date', 'Subject Code', 'Subject Name', 'Faculty', 'Status'];
    const rows = studentSessions.map((s) => [
      escapeCsvCell(s.date),
      escapeCsvCell(s.subjectCode),
      escapeCsvCell(s.subjectName),
      escapeCsvCell(s.facultyName),
      escapeCsvCell(s.records[currentStudent.id].toUpperCase()),
    ]);
    const csv = [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.join(','))].join(
      '\n'
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-demo-${currentStudent.registrationNumber}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!currentStudent) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Attendance Analytics
            </h1>
            <Badge variant="amber">DEMO DATA</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Local demonstration attendance records for {currentStudent.name} (
            {currentStudent.semester} • {currentStudent.section}). Not connected to
            GIFT&apos;s official biometric system.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            aria-label="Filter attendance by month"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="all">All Months</option>
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={studentSessions.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E3B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-900 disabled:opacity-50 dark:bg-blue-600"
          >
            <Download className="h-3.5 w-3.5" />
            Download CSV Report
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold text-slate-500 uppercase">
            Overall Percentage
          </p>
          <p
            className={`mt-1 text-3xl font-bold ${
              summary.pct < 75 ? 'text-rose-600' : 'text-emerald-600'
            }`}
          >
            {summary.pct}%
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold text-slate-500 uppercase">
            Total Classes
          </p>
          <p className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">
            {summary.total}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold text-slate-500 uppercase">
            Present Days
          </p>
          <p className="mt-1 text-3xl font-bold text-emerald-600">
            {summary.present}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold text-slate-500 uppercase">
            Absent Days
          </p>
          <p className="mt-1 text-3xl font-bold text-rose-600">{summary.absent}</p>
        </div>
      </div>

      {/* Subject-wise Breakdown */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">
          Subject-Wise Attendance Summary
        </h2>
        {summary.subjects.length === 0 ? (
          <p className="text-sm text-slate-500">
            No attendance sessions recorded for your profile yet.
          </p>
        ) : (
          <div className="space-y-4">
            {summary.subjects.map((sub) => {
              const below75 = sub.pct < 75;
              return (
                <div
                  key={sub.code}
                  className={`rounded-xl border p-4 ${
                    below75
                      ? 'border-rose-200 bg-rose-50/50 dark:border-rose-900/60 dark:bg-rose-950/20'
                      : 'border-slate-100 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/40'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-blue-700 dark:text-blue-400">
                        {sub.code}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {sub.name}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      {below75 ? (
                        <Badge variant="red">
                          <AlertTriangle className="h-3 w-3" />
                          Below 75%
                        </Badge>
                      ) : (
                        <Badge variant="green">
                          <CheckCircle2 className="h-3 w-3" />
                          Eligible (&ge;75%)
                        </Badge>
                      )}
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {sub.pct}% ({sub.present}/{sub.total})
                      </span>
                    </div>
                  </div>
                  <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div
                      className={`h-full rounded-full transition-all ${
                        below75 ? 'bg-rose-600' : 'bg-emerald-600'
                      }`}
                      style={{ width: `${sub.pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Attendance History Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Attendance History
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase dark:bg-slate-800/60 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Faculty</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {studentSessions.map((sess) => {
                const st = sess.records[currentStudent.id];
                return (
                  <tr key={sess.id}>
                    <td className="px-4 py-3 font-mono text-xs">{sess.date}</td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                        {sess.subjectCode}
                      </span>{' '}
                      <span className="font-medium text-slate-900 dark:text-white">
                        {sess.subjectName}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      {sess.facultyName}
                    </td>
                    <td className="px-4 py-3">
                      {st === 'present' ? (
                        <Badge variant="green">Present</Badge>
                      ) : (
                        <Badge variant="red">Absent</Badge>
                      )}
                    </td>
                  </tr>
                );
              })}
              {studentSessions.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-6 text-center text-xs text-slate-500"
                  >
                    No attendance records found for the selected filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
