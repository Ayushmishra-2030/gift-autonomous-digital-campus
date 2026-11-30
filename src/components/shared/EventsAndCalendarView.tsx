import React, { useMemo, useState } from 'react';
import { Calendar, Clock, ExternalLink, MapPin, Search } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { ACADEMIC_STRUCTURE_NOTES } from '../../data/officialGiftData';
import { EventCategory } from '../../types/campus';
import { isSafeExternalUrl } from '../../utils/security';
import { Badge } from '../common/Badge';

const CATEGORIES: Array<EventCategory | 'All'> = [
  'All',
  'Technical',
  'Cultural',
  'Workshop',
  'Seminar',
  'Sports',
  'Examination',
  'Holiday',
  'Academic',
];

export const EventsAndCalendarView: React.FC = () => {
  const { state } = useCampus();
  const [category, setCategory] = useState<EventCategory | 'All'>('All');
  const [query, setQuery] = useState('');

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.events.filter((ev) => {
      if (category !== 'All' && ev.category !== category) return false;
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.description.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q)
      );
    });
  }, [state.events, category, query]);

  const statusBadge = (status: string) => {
    if (status === 'verified_institutional') {
      return <Badge variant="green">Verified Institutional Event</Badge>;
    }
    if (status === 'admin_demo') {
      return <Badge variant="blue">Admin Demo Entry</Badge>;
    }
    return <Badge variant="amber">DEMO SAMPLE — Verify Circular</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Events, Holidays &amp; Academic Calendar
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Institutional festivals, examination windows, holidays, and academic
            structure for GIFT Autonomous, Bhubaneswar.
          </p>
        </div>
        <a
          href="https://top-autonomous-college-in-odisha.gift.edu.in/academic-calendar/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg bg-[#0B1E3B] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900 dark:bg-blue-600"
        >
          Official Academic Calendar
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Verified Academic Structure Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            GIFT Autonomous Semester Structure (Verified Regulations)
          </h2>
          <Badge variant="green">Verified from gift.edu.in</Badge>
        </div>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {ACADEMIC_STRUCTURE_NOTES.map((note, idx) => (
            <li
              key={idx}
              className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:bg-slate-800/70 dark:text-slate-300"
            >
              {note}
            </li>
          ))}
        </ul>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? 'bg-[#0B1E3B] text-white dark:bg-blue-600'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events or holidays..."
            className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pr-3 pl-8 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
      </div>

      {/* Events List */}
      {filteredEvents.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          No events or holidays match your current filter.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredEvents.map((ev) => (
            <article
              key={ev.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="navy">{ev.category}</Badge>
                  {statusBadge(ev.verificationStatus)}
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                  {ev.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {ev.description}
                </p>
              </div>
              <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 text-blue-600" />
                  <span>{ev.date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-blue-600" />
                  <span>{ev.time}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-blue-600" />
                  <span>{ev.venue}</span>
                </div>
                {ev.sourceUrl && isSafeExternalUrl(ev.sourceUrl) && (
                  <a
                    href={ev.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 pt-1 font-semibold text-blue-700 hover:underline dark:text-blue-400"
                  >
                    {ev.sourceLabel}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
