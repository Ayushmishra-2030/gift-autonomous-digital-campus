import React, { useMemo, useState } from 'react';
import { ExternalLink, Globe, Search, ShieldCheck } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { isSafeExternalUrl } from '../../utils/security';
import { Badge } from '../common/Badge';

export const ResourcesDirectoryView: React.FC = () => {
  const { state } = useCampus();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(state.resources.map((r) => r.category)))],
    [state.resources]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.resources.filter((r) => {
      if (category !== 'All' && r.category !== category) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.url.toLowerCase().includes(q)
      );
    });
  }, [state.resources, query, category]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          College Resource Directory
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Every official GIFT Autonomous portal, timetable service, academic calendar,
          and CMS link in one searchable directory. All external links open safely in a
          new tab.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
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
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search official portals..."
            className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pr-3 pl-8 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((res) => (
          <div
            key={res.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <Badge variant="blue">{res.category}</Badge>
                {res.verified && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Official Link
                  </span>
                )}
              </div>
              <h3 className="mt-3 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <Globe className="h-4 w-4 text-[#0B1E3B] dark:text-blue-400" />
                {res.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {res.description}
              </p>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
              {isSafeExternalUrl(res.url) ? (
                <a
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
                >
                  Open {res.url}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <span className="text-xs text-rose-600">
                  Blocked unsafe URL protocol
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
