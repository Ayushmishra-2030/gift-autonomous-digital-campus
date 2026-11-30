import React, { useMemo, useState } from 'react';
import {
  Bell,
  BookOpen,
  Calendar,
  CheckSquare,
  ClipboardList,
  ExternalLink,
  FileSpreadsheet,
  FolderKanban,
  GraduationCap,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  Shield,
  Sun,
  User,
  Users,
  X,
} from 'lucide-react';
import { NavSection, useCampus } from '../context/CampusContext';
import { GIFT_INSTITUTION_INFO } from '../data/officialGiftData';
import { isSafeExternalUrl } from '../utils/security';
import { Badge } from './common/Badge';

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.FC<{ className?: string }>;
}

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    state,
    authMode,
    sessionAccount,
    currentStudent,
    activeNav,
    setActiveNav,
    theme,
    toggleTheme,
    logout,
    recoveryNotice,
    dismissRecoveryNotice,
  } = useCampus();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);

  const navItems: NavItem[] = useMemo(() => {
    if (!sessionAccount) return [];
    if (sessionAccount.role === 'student') {
      return [
        { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'profile', label: 'My Profile', icon: User },
        { id: 'timetable', label: 'Timetable', icon: Calendar },
        { id: 'attendance', label: 'Attendance', icon: CheckSquare },
        { id: 'events', label: 'Events & Holidays', icon: Bell },
        { id: 'resources', label: 'College Resources', icon: BookOpen },
        { id: 'about', label: 'About This Project', icon: Info },
      ];
    }
    if (sessionAccount.role === 'faculty') {
      return [
        { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'profile', label: 'Faculty Profile', icon: User },
        { id: 'faculty-attendance', label: 'Mark Attendance', icon: ClipboardList },
        { id: 'faculty-classes', label: 'Assigned Classes', icon: Users },
        { id: 'timetable', label: 'Timetables', icon: Calendar },
        { id: 'events', label: 'Events & Holidays', icon: Bell },
        { id: 'resources', label: 'College Resources', icon: BookOpen },
        { id: 'about', label: 'About This Project', icon: Info },
      ];
    }
    return [
      { id: 'overview', label: 'Admin Overview', icon: LayoutDashboard },
      { id: 'admin-students', label: 'Students', icon: GraduationCap },
      { id: 'admin-faculty', label: 'Faculty', icon: Users },
      { id: 'admin-academics', label: 'Depts & Timetables', icon: FolderKanban },
      { id: 'admin-events', label: 'Events & Resources', icon: Calendar },
      { id: 'admin-logs', label: 'Logs & Export/Reset', icon: FileSpreadsheet },
      { id: 'about', label: 'About This Project', icon: Info },
    ];
  }, [sessionAccount]);

  // Global search results across resources, events, faculty, and timetables
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    const results: Array<{
      title: string;
      subtitle: string;
      type: string;
      nav?: NavSection;
      url?: string;
    }> = [];

    state.resources.forEach((r) => {
      if (
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
      ) {
        results.push({
          title: r.title,
          subtitle: r.category,
          type: 'Resource',
          url: r.url,
        });
      }
    });

    state.events.forEach((e) => {
      if (
        e.title.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q)
      ) {
        results.push({
          title: e.title,
          subtitle: `${e.category} • ${e.date}`,
          type: 'Event',
          nav: 'events',
        });
      }
    });

    state.faculty.forEach((f) => {
      if (
        f.name.toLowerCase().includes(q) ||
        f.department.toLowerCase().includes(q)
      ) {
        results.push({
          title: f.name,
          subtitle: `${f.designation} • ${f.department}`,
          type: 'Faculty',
          nav: sessionAccount?.role === 'admin' ? 'admin-faculty' : 'timetable',
        });
      }
    });

    state.timetables.forEach((t) => {
      if (
        t.section.toLowerCase().includes(q) ||
        t.semester.toLowerCase().includes(q) ||
        t.slots.some((s) => s.subjectName.toLowerCase().includes(q))
      ) {
        results.push({
          title: `${t.programme} ${t.semester} — ${t.section}`,
          subtitle: 'Weekly Timetable',
          type: 'Timetable',
          nav: 'timetable',
        });
      }
    });

    return results.slice(0, 8);
  }, [searchQuery, state, sessionAccount]);

  // Notifications: low attendance alert for student + latest events
  const notifications = useMemo(() => {
    const items: Array<{ id: string; title: string; detail: string; urgent?: boolean }> =
      [];
    if (currentStudent) {
      const subjectMap = new Map<string, { name: string; present: number; total: number }>();
      state.attendanceSessions.forEach((sess) => {
        if (
          sess.semester === currentStudent.semester &&
          sess.section === currentStudent.section &&
          sess.records[currentStudent.id]
        ) {
          const cur = subjectMap.get(sess.subjectCode) ?? {
            name: sess.subjectName,
            present: 0,
            total: 0,
          };
          cur.total += 1;
          if (sess.records[currentStudent.id] === 'present') cur.present += 1;
          subjectMap.set(sess.subjectCode, cur);
        }
      });
      subjectMap.forEach((val, code) => {
        const pct = val.total > 0 ? Math.round((val.present / val.total) * 100) : 100;
        if (pct < 75) {
          items.push({
            id: `att-${code}`,
            title: `Low Attendance Warning: ${code}`,
            detail: `${val.name} is at ${pct}% (below 75% threshold — Demo Data).`,
            urgent: true,
          });
        }
      });
    }
    state.events.slice(0, 3).forEach((ev) => {
      items.push({
        id: ev.id,
        title: ev.title,
        detail: `${ev.category} • ${ev.date}`,
      });
    });
    return items;
  }, [currentStudent, state.attendanceSessions, state.events]);

  const handleNavClick = (id: NavSection) => {
    setActiveNav(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Persistent Mode Notice Strip */}
      <div
        className={`no-print border-b px-4 py-1.5 text-center text-xs font-medium ${
          authMode === 'supabase'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-200'
            : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/60 dark:text-amber-200'
        }`}
      >
        {authMode === 'supabase'
          ? 'AUTHENTICATED MODE • Signed in via Supabase Auth with database Row Level Security.'
          : 'DEMO PORTAL • Fictional accounts & local browser data only. Not connected to official GIFT CMS or biometric attendance.'}
      </div>

      {recoveryNotice && (
        <div className="no-print flex items-center justify-between bg-blue-50 px-4 py-2 text-xs text-blue-900 dark:bg-blue-950 dark:text-blue-200">
          <span>
            Corrupted local storage data was detected and safely recovered to default
            demonstration state.
          </span>
          <button
            type="button"
            onClick={dismissRecoveryNotice}
            className="font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="flex min-h-[calc(100vh-2rem)]">
        {/* Desktop Sidebar */}
        <aside className="no-print hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-[#0B1E3B] text-white lg:flex dark:border-slate-800">
          <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
              <GraduationCap className="h-5 w-5 text-sky-300" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-tight">
                {GIFT_INSTITUTION_INFO.shortName}
              </p>
              <p className="truncate text-[11px] text-sky-200">Digital Campus</p>
            </div>
          </div>

          <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? 'bg-white/15 text-white shadow-xs'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="border-t border-white/10 p-4">
            <div className="rounded-lg bg-white/5 p-3">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-sky-300" />
                <span className="text-xs font-semibold uppercase tracking-wide text-sky-200">
                  {sessionAccount?.role} Mode
                </span>
              </div>
              <p className="mt-1 truncate text-sm font-medium text-white">
                {sessionAccount?.displayName}
              </p>
              <p className="truncate font-mono text-[11px] text-slate-300">
                {sessionAccount?.identifier}
              </p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              Switch / Sign Out
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="no-print fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-950/60"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-[#0B1E3B] text-white shadow-xl">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
                <div className="flex items-center gap-2.5">
                  <GraduationCap className="h-5 w-5 text-sky-300" />
                  <span className="text-sm font-bold">GIFT Digital Campus</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg p-1 text-slate-300 hover:bg-white/10"
                  aria-label="Close navigation menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeNav === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                        active
                          ? 'bg-white/15 text-white'
                          : 'text-slate-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
              <div className="border-t border-white/10 p-4">
                <button
                  type="button"
                  onClick={logout}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold text-white"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Header */}
          <header className="no-print sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-xs sm:px-6 dark:border-slate-800 dark:bg-slate-900/95">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>

              {/* Global Search */}
              <div className="relative w-full max-w-md">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search timetables, faculty, events, resources..."
                  aria-label="Global campus search"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-900"
                />
                {searchResults.length > 0 && (
                  <div className="absolute top-full left-0 z-40 mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                    {searchResults.map((res, idx) =>
                      res.url && isSafeExternalUrl(res.url) ? (
                        <a
                          key={idx}
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setSearchQuery('')}
                          className="flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900 dark:text-white">
                              {res.title}
                            </p>
                            <p className="truncate text-slate-500">{res.subtitle}</p>
                          </div>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                        </a>
                      ) : (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            if (res.nav) setActiveNav(res.nav);
                            setSearchQuery('');
                          }}
                          className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900 dark:text-white">
                              {res.title}
                            </p>
                            <p className="truncate text-slate-500">{res.subtitle}</p>
                          </div>
                          <Badge variant="blue">{res.type}</Badge>
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                aria-label="Toggle dark mode"
                title="Toggle dark/light mode"
              >
                {theme === 'light' ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4" />
                )}
              </button>

              {/* Notification Panel */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((p) => !p)}
                  className="relative rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {notifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white">
                      {notifications.length}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 z-40 mt-2 w-80 max-w-[90vw] rounded-xl border border-slate-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Campus Notifications
                      </span>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        Close
                      </button>
                    </div>
                    <div className="space-y-2">
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`rounded-lg border p-2.5 text-xs ${
                            n.urgent
                              ? 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200'
                              : 'border-slate-100 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300'
                          }`}
                        >
                          <p className="font-semibold">{n.title}</p>
                          <p className="mt-0.5 opacity-90">{n.detail}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={logout}
                className="hidden items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 sm:inline-flex dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </header>

          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
};
