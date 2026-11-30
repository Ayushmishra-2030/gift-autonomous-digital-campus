import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Clock,
  ExternalLink,
  FlaskConical,
  Printer,
  Search,
  User,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import {
  VERIFIED_PROGRAMMES,
  VERIFIED_SECTIONS_BY_SEMESTER,
  VERIFIED_SEMESTERS,
} from '../../data/officialGiftData';
import { DayOfWeek, SlotType } from '../../types/campus';
import { isSafeExternalUrl } from '../../utils/security';
import { Badge } from '../common/Badge';

const DAYS: DayOfWeek[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

function getTodayAndTomorrow(): { today: DayOfWeek; tomorrow: DayOfWeek } {
  const jsDay = new Date().getDay(); // 0=Sun, 1=Mon...
  const map: Record<number, DayOfWeek> = {
    1: 'Monday',
    2: 'Tuesday',
    3: 'Wednesday',
    4: 'Thursday',
    5: 'Friday',
    6: 'Saturday',
  };
  const today = map[jsDay] ?? 'Monday';
  const nextJsDay = jsDay === 6 ? 1 : jsDay === 0 ? 1 : jsDay + 1;
  const tomorrow = map[nextJsDay] ?? 'Tuesday';
  return { today, tomorrow };
}

export const TimetableView: React.FC = () => {
  const { state, currentStudent } = useCampus();
  const [{ today, tomorrow }] = useState(() => getTodayAndTomorrow());

  const [programme, setProgramme] = useState<string>(
    currentStudent?.programme ?? 'B.Tech'
  );
  const [semester, setSemester] = useState<string>(
    currentStudent?.semester ?? '1st Semester'
  );
  const [section, setSection] = useState<string>(
    currentStudent?.section ?? 'Kalam'
  );
  const [viewMode, setViewMode] = useState<'week' | 'today' | 'tomorrow'>('week');
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<SlotType | 'all'>('all');

  const availableSections = useMemo(() => {
    const verified = VERIFIED_SECTIONS_BY_SEMESTER[semester] ?? ['Section A', 'Section B'];
    const fromTimetables = state.timetables
      .filter((t) => t.programme === programme && t.semester === semester)
      .map((t) => t.section);
    return Array.from(new Set([...verified, ...fromTimetables]));
  }, [programme, semester, state.timetables]);

  const activeTimetable = useMemo(() => {
    return state.timetables.find(
      (t) =>
        t.programme === programme &&
        t.semester === semester &&
        t.section === section
    );
  }, [state.timetables, programme, semester, section]);

  const visibleDays = useMemo(() => {
    if (viewMode === 'today') return [today];
    if (viewMode === 'tomorrow') return [tomorrow];
    return DAYS;
  }, [viewMode, today, tomorrow]);

  const filteredSlots = useMemo(() => {
    if (!activeTimetable) return [];
    const q = searchTerm.trim().toLowerCase();
    return activeTimetable.slots.filter((slot) => {
      if (typeFilter !== 'all' && slot.type !== typeFilter) return false;
      if (!q) return true;
      return (
        slot.subjectName.toLowerCase().includes(q) ||
        slot.subjectCode.toLowerCase().includes(q) ||
        slot.facultyName.toLowerCase().includes(q) ||
        slot.room.toLowerCase().includes(q)
      );
    });
  }, [activeTimetable, searchTerm, typeFilter]);

  const slotBadge = (type: SlotType) => {
    if (type === 'lab') return <Badge variant="blue">Lab Session</Badge>;
    if (type === 'break') return <Badge variant="amber">Break</Badge>;
    if (type === 'free') return <Badge variant="slate">Free / Library</Badge>;
    return <Badge variant="navy">Theory</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Academic Timetable
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            View class schedules by programme, semester, and section. Live official
            schedules are hosted on GIFT&apos;s dedicated timetable portals.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Printer className="h-4 w-4" />
          Print Timetable
        </button>
      </div>

      {/* Direct Official Timetable Portals */}
      <div className="no-print grid gap-3 sm:grid-cols-3">
        {[
          {
            label: 'Official Student Timetable',
            url: 'https://timetable.gift.edu.in/',
          },
          {
            label: 'Official Faculty Timetable',
            url: 'https://www.mytimetable.gift.edu.in/',
          },
          {
            label: 'Official Room & Lab Timetable',
            url: 'https://rooms.gift.edu.in/',
          },
        ].map((link) =>
          isSafeExternalUrl(link.url) ? (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50/60 px-4 py-3 text-sm font-semibold text-blue-900 transition hover:bg-blue-100/70 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200 dark:hover:bg-blue-950/70"
            >
              <span className="truncate">{link.label}</span>
              <ExternalLink className="h-4 w-4 shrink-0" />
            </a>
          ) : null
        )}
      </div>

      {/* Filters */}
      <div className="no-print rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500 uppercase">
              Programme
            </label>
            <select
              value={programme}
              onChange={(e) => setProgramme(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {VERIFIED_PROGRAMMES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500 uppercase">
              Semester
            </label>
            <select
              value={semester}
              onChange={(e) => {
                const nextSem = e.target.value;
                setSemester(nextSem);
                const nextSections =
                  VERIFIED_SECTIONS_BY_SEMESTER[nextSem] ?? ['Section A'];
                setSection(nextSections[0]);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {VERIFIED_SEMESTERS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500 uppercase">
              Section / Group
            </label>
            <select
              value={section}
              onChange={(e) => setSection(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {availableSections.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500 uppercase">
              Session Type
            </label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as SlotType | 'all')}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="all">All Periods</option>
              <option value="theory">Theory Only</option>
              <option value="lab">Labs Only</option>
              <option value="break">Breaks</option>
              <option value="free">Free / Library</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500 uppercase">
              Search Subject / Room
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-8 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>
        </div>

        {/* Today / Tomorrow / Week Tabs */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="flex gap-1.5">
            {(
              [
                { id: 'week', label: 'Full Week (Mon–Sat)' },
                { id: 'today', label: `Today (${today})` },
                { id: 'tomorrow', label: `Tomorrow (${tomorrow})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewMode(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === tab.id
                    ? 'bg-[#0B1E3B] text-white dark:bg-blue-600'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {activeTimetable && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Badge variant="amber">DEMO SAMPLE SCHEDULE</Badge>
              <span>{activeTimetable.lastUpdatedLabel}</span>
            </div>
          )}
        </div>
      </div>

      {/* Timetable Content or Honest Unavailable State */}
      {!activeTimetable ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
            Local Sample Timetable Not Available for {programme} • {semester} •{' '}
            {section}
          </h3>
          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600 dark:text-slate-400">
            To avoid inventing unverified schedules, this portal only displays sample
            templates for selected CSE sections. Please view the live official
            timetable for this section directly on GIFT&apos;s official portal.
          </p>
          <a
            href="https://timetable.gift.edu.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0B1E3B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 dark:bg-blue-600"
          >
            Open Official Student Timetable
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs text-blue-900 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
            <strong>Source Attribution:</strong> {activeTimetable.sourceLabel} —{' '}
            <a
              href={activeTimetable.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline"
            >
              Open timetable.gift.edu.in
            </a>
          </div>

          <div className="grid gap-4">
            {visibleDays.map((day) => {
              const daySlots = filteredSlots.filter((s) => s.day === day);
              return (
                <section
                  key={day}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-800/60">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-[#0B1E3B] dark:text-blue-400" />
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {day}
                      </h3>
                    </div>
                    <span className="text-xs text-slate-500">
                      {daySlots.length} {daySlots.length === 1 ? 'period' : 'periods'}
                    </span>
                  </div>

                  {daySlots.length === 0 ? (
                    <p className="px-4 py-4 text-xs text-slate-500">
                      No matching periods scheduled for {day}.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {daySlots.map((slot) => (
                        <div
                          key={slot.id}
                          className={`flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${
                            slot.type === 'break'
                              ? 'bg-amber-50/40 dark:bg-amber-950/20'
                              : slot.type === 'lab'
                              ? 'bg-blue-50/30 dark:bg-blue-950/20'
                              : ''
                          }`}
                        >
                          <div className="flex flex-wrap items-center gap-3">
                            <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-slate-600 dark:text-slate-300">
                              <Clock className="h-3.5 w-3.5 text-slate-400" />
                              {slot.timeRange}
                            </div>
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs font-bold text-blue-700 dark:text-blue-400">
                                  {slot.subjectCode}
                                </span>
                                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                                  {slot.subjectName}
                                </span>
                                {slotBadge(slot.type)}
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                                <span className="inline-flex items-center gap-1">
                                  <User className="h-3 w-3" />
                                  {slot.facultyName}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <FlaskConical className="h-3 w-3" />
                                  Room: {slot.room}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
