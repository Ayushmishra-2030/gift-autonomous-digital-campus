import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  GraduationCap,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { DayOfWeek } from '../../types/campus';
import { isSafeExternalUrl } from '../../utils/security';
import { Badge } from '../common/Badge';

function getTodayName(): DayOfWeek {
  const map: Record<number, DayOfWeek> = {
    1: 'Monday',
    2: 'Tuesday',
    3: 'Wednesday',
    4: 'Thursday',
    5: 'Friday',
    6: 'Saturday',
  };
  return map[new Date().getDay()] ?? 'Monday';
}

export const StudentDashboard: React.FC = () => {
  const { state, currentStudent, setActiveNav } = useCampus();
  const today = getTodayName();

  const stats = useMemo(() => {
    if (!currentStudent) return { total: 0, present: 0, pct: 0, lowSubjects: [] as string[] };
    let total = 0;
    let present = 0;
    const bySubject = new Map<string, { name: string; p: number; t: number }>();

    state.attendanceSessions.forEach((sess) => {
      const status = sess.records[currentStudent.id];
      if (
        sess.semester === currentStudent.semester &&
        sess.section === currentStudent.section &&
        status
      ) {
        total += 1;
        if (status === 'present') present += 1;
        const cur = bySubject.get(sess.subjectCode) ?? {
          name: sess.subjectName,
          p: 0,
          t: 0,
        };
        cur.t += 1;
        if (status === 'present') cur.p += 1;
        bySubject.set(sess.subjectCode, cur);
      }
    });

    const lowSubjects: string[] = [];
    bySubject.forEach((v, code) => {
      if (v.t > 0 && (v.p / v.t) * 100 < 75) {
        lowSubjects.push(`${code} (${Math.round((v.p / v.t) * 100)}%)`);
      }
    });

    return {
      total,
      present,
      pct: total > 0 ? Math.round((present / total) * 100) : 0,
      lowSubjects,
    };
  }, [currentStudent, state.attendanceSessions]);

  const todayClasses = useMemo(() => {
    if (!currentStudent) return [];
    const tt = state.timetables.find(
      (t) =>
        t.programme === currentStudent.programme &&
        t.semester === currentStudent.semester &&
        t.section === currentStudent.section
    );
    return tt ? tt.slots.filter((s) => s.day === today) : [];
  }, [currentStudent, state.timetables, today]);

  if (!currentStudent) return null;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-[#0B1E3B] p-6 text-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-white/15 px-2 py-0.5 text-[11px] font-semibold text-sky-200">
                STUDENT DEMO PORTAL
              </span>
              <span className="text-xs text-sky-200">
                {currentStudent.registrationNumber}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight">
              Welcome, {currentStudent.name}
            </h1>
            <p className="mt-1 text-sm text-sky-100">
              {currentStudent.programme} • {currentStudent.department} •{' '}
              {currentStudent.semester} (Section {currentStudent.section})
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveNav('profile')}
            className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/25"
          >
            <GraduationCap className="h-4 w-4" />
            View Profile
          </button>
        </div>
      </div>

      {/* Low Attendance Alert */}
      {stats.lowSubjects.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-900 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
            <div>
              <p className="text-sm font-bold">
                Attendance Below 75% Warning (Demo Data)
              </p>
              <p className="text-xs">
                Subjects needing attention: {stats.lowSubjects.join(', ')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveNav('attendance')}
            className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
          >
            View Attendance
          </button>
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">
              Overall Attendance (Demo)
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
            {stats.pct}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {stats.present} present out of {stats.total} recorded sessions
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">
              Today&apos;s Schedule ({today})
            </span>
            <Calendar className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
            {todayClasses.filter((c) => c.type !== 'break').length}
          </p>
          <button
            type="button"
            onClick={() => setActiveNav('timetable')}
            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
          >
            Open Weekly Timetable
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">
              Upcoming Events
            </span>
            <Badge variant="blue">{state.events.length} Listed</Badge>
          </div>
          <p className="mt-2 truncate text-base font-bold text-slate-900 dark:text-white">
            {state.events[0]?.title ?? 'No events'}
          </p>
          <button
            type="button"
            onClick={() => setActiveNav('events')}
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
          >
            View Events &amp; Holidays
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Today's Classes + Quick Links */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Today&apos;s Classes ({today})
            </h2>
            <Badge variant="amber">DEMO SAMPLE</Badge>
          </div>
          {todayClasses.length === 0 ? (
            <div className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              No local sample timetable for {currentStudent.semester} — Section{' '}
              {currentStudent.section}.{' '}
              <a
                href="https://timetable.gift.edu.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-700 underline dark:text-blue-400"
              >
                Check official timetable.gift.edu.in
              </a>
            </div>
          ) : (
            <div className="space-y-2.5">
              {todayClasses.map((slot) => (
                <div
                  key={slot.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {slot.subjectCode} • {slot.subjectName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {slot.facultyName} • Room: {slot.room}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-slate-600 dark:text-slate-300">
                    <Clock className="h-3.5 w-3.5" />
                    {slot.timeRange}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">
            Official GIFT Quick Links
          </h2>
          <div className="space-y-2">
            {state.resources.slice(0, 5).map((res) =>
              isSafeExternalUrl(res.url) ? (
                <a
                  key={res.id}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <span className="truncate">{res.title}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                </a>
              ) : null
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
