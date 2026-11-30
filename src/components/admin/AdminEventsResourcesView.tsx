import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { EventCategory, ResourceLink } from '../../types/campus';
import { Badge } from '../common/Badge';
import { ConfirmModal } from '../common/ConfirmModal';

export const AdminEventsResourcesView: React.FC = () => {
  const { state, addEvent, deleteEvent, addResource, deleteResource } = useCampus();
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'event' | 'resource';
    id: string;
    label: string;
  } | null>(null);

  const [evTitle, setEvTitle] = useState('');
  const [evDate, setEvDate] = useState('2026-12-10');
  const [evTime, setEvTime] = useState('10:00 AM');
  const [evVenue, setEvVenue] = useState('Main Auditorium');
  const [evCat, setEvCat] = useState<EventCategory>('Workshop');
  const [evDesc, setEvDesc] = useState('');

  const [resTitle, setResTitle] = useState('');
  const [resUrl, setResUrl] = useState('');
  const [resCat, setResCat] = useState<ResourceLink['category']>('Official Portals');
  const [resDesc, setResDesc] = useState('');
  const [resError, setResError] = useState('');

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim()) return;
    addEvent({
      title: evTitle,
      date: evDate,
      time: evTime,
      venue: evVenue,
      category: evCat,
      description: evDesc || 'Demonstration campus event added by Admin.',
      verificationStatus: 'admin_demo',
      sourceLabel: 'Admin Demo Entry',
    });
    setEvTitle('');
    setEvDesc('');
  };

  const handleAddResource = (e: React.FormEvent) => {
    e.preventDefault();
    setResError('');
    const result = addResource({
      title: resTitle,
      url: resUrl,
      category: resCat,
      description: resDesc || 'Campus resource link.',
      verified: false,
    });
    if (!result.ok) {
      setResError(result.error ?? 'Invalid URL');
      return;
    }
    setResTitle('');
    setResUrl('');
    setResDesc('');
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        Events, Holidays &amp; Resource Management
      </h1>

      {/* Add Event / Holiday */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-3 text-base font-bold text-slate-900 dark:text-white">
          Add Demo Event or Holiday
        </h2>
        <form onSubmit={handleAddEvent} className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            value={evTitle}
            onChange={(e) => setEvTitle(e.target.value)}
            placeholder="Event or Holiday Title"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
          <input
            type="date"
            value={evDate}
            onChange={(e) => setEvDate(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
          <select
            value={evCat}
            onChange={(e) => setEvCat(e.target.value as EventCategory)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            {(
              [
                'Technical',
                'Cultural',
                'Workshop',
                'Seminar',
                'Sports',
                'Examination',
                'Holiday',
                'Academic',
              ] as const
            ).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={evTime}
            onChange={(e) => setEvTime(e.target.value)}
            placeholder="Time"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
          <input
            type="text"
            value={evVenue}
            onChange={(e) => setEvVenue(e.target.value)}
            placeholder="Venue"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#0B1E3B] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900 dark:bg-blue-600"
          >
            <Plus className="h-4 w-4" /> Add Event
          </button>
          <input
            type="text"
            value={evDesc}
            onChange={(e) => setEvDesc(e.target.value)}
            placeholder="Short description..."
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-3 dark:border-slate-700 dark:bg-slate-800"
          />
        </form>

        <div className="mt-4 space-y-2">
          {state.events.map((ev) => (
            <div
              key={ev.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm dark:border-slate-800"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Badge variant="blue">{ev.category}</Badge>
                  <span className="truncate font-semibold">{ev.title}</span>
                </div>
                <p className="text-xs text-slate-500">
                  {ev.date} • {ev.venue}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDeleteTarget({ type: 'event', id: ev.id, label: ev.title })
                }
                className="text-rose-600 hover:text-rose-700"
                aria-label={`Delete ${ev.title}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Add Resource Link */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-3 text-base font-bold text-slate-900 dark:text-white">
          Resource Link Management
        </h2>
        <form onSubmit={handleAddResource} className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            value={resTitle}
            onChange={(e) => setResTitle(e.target.value)}
            placeholder="Resource Title"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
          <input
            type="url"
            required
            value={resUrl}
            onChange={(e) => setResUrl(e.target.value)}
            placeholder="https://..."
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
          <select
            value={resCat}
            onChange={(e) => setResCat(e.target.value as ResourceLink['category'])}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            {(
              [
                'Official Portals',
                'Timetables',
                'Academic',
                'CMS & ERP',
                'Examinations',
                'Campus Life',
              ] as const
            ).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={resDesc}
            onChange={(e) => setResDesc(e.target.value)}
            placeholder="Description..."
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2 dark:border-slate-700 dark:bg-slate-800"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#0B1E3B] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900 dark:bg-blue-600"
          >
            <Plus className="h-4 w-4" /> Add Link
          </button>
        </form>
        {resError && <p className="mt-2 text-xs text-rose-600">{resError}</p>}

        <div className="mt-4 space-y-2">
          {state.resources.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm dark:border-slate-800"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold">{r.title}</p>
                <p className="truncate text-xs text-slate-500">{r.url}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDeleteTarget({ type: 'resource', id: r.id, label: r.title })
                }
                className="text-rose-600 hover:text-rose-700"
                aria-label={`Delete ${r.title}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <ConfirmModal
        open={deleteTarget !== null}
        title="Confirm Deletion"
        message={`Delete "${deleteTarget?.label}" from local demonstration records?`}
        confirmLabel="Delete"
        destructive
        onConfirm={() => {
          if (deleteTarget) {
            if (deleteTarget.type === 'event') deleteEvent(deleteTarget.id);
            else deleteResource(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
