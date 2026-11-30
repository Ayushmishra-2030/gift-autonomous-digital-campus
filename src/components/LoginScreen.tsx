import React, { useState } from 'react';
import {
  Building2,
  Database,
  ExternalLink,
  GraduationCap,
  Info,
  KeyRound,
  Lock,
  Mail,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { DEMO_ACCOUNTS } from '../data/demoSeedData';
import { GIFT_INSTITUTION_INFO, OFFICIAL_GIFT_RESOURCES } from '../data/officialGiftData';
import { isSupabaseConfigured } from '../lib/supabaseClient';
import { useCampus } from '../context/CampusContext';
import { UserRole } from '../types/campus';
import { isSafeExternalUrl } from '../utils/security';

export const LoginScreen: React.FC<{ onOpenAboutPublic: () => void }> = ({
  onOpenAboutPublic,
}) => {
  const {
    loginWithDemoAccount,
    signInWithSupabase,
    sendSupabasePasswordReset,
    theme,
    toggleTheme,
  } = useCampus();

  const [authTab, setAuthTab] = useState<'demo' | 'supabase'>(
    isSupabaseConfigured ? 'supabase' : 'demo'
  );
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [selectedAccountId, setSelectedAccountId] = useState<string>('stu-1');
  const [enteredCode, setEnteredCode] = useState<string>('DEMO-STU-01');
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Supabase Auth form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [supaStatus, setSupaStatus] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);

  const roleAccounts = DEMO_ACCOUNTS.filter((a) => a.role === selectedRole);
  const activeAccount =
    roleAccounts.find((a) => a.id === selectedAccountId) ?? roleAccounts[0];

  const handleRoleChange = (role: UserRole) => {
    setSelectedRole(role);
    const first = DEMO_ACCOUNTS.find((a) => a.role === role);
    if (first) {
      setSelectedAccountId(first.id);
      setEnteredCode(first.demoAccessCode);
    }
    setErrorMsg('');
  };

  const handleAccountSelect = (id: string) => {
    setSelectedAccountId(id);
    const acc = DEMO_ACCOUNTS.find((a) => a.id === id);
    if (acc) {
      setEnteredCode(acc.demoAccessCode);
    }
    setErrorMsg('');
  };

  const handleDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAccount) return;
    if (enteredCode.trim() !== activeAccount.demoAccessCode) {
      setErrorMsg(
        `Demo access code mismatch. Use the displayed fictional code: ${activeAccount.demoAccessCode}`
      );
      return;
    }
    loginWithDemoAccount(activeAccount.id);
  };

  const handleSupabaseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSupaStatus(null);
    const res = await signInWithSupabase(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setSupaStatus({ ok: false, text: res.message });
    }
  };

  const handlePasswordReset = async () => {
    if (!email.trim()) {
      setSupaStatus({ ok: false, text: 'Enter your email address first.' });
      return;
    }
    setSubmitting(true);
    const res = await sendSupabasePasswordReset(email);
    setSubmitting(false);
    setSupaStatus({ ok: res.ok, text: res.message });
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="border-b border-slate-200 bg-[#0B1E3B] text-white dark:border-slate-800">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/20">
              <GraduationCap className="h-6 w-6 text-sky-300" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight sm:text-lg">
                {GIFT_INSTITUTION_INFO.name}
              </h1>
              <p className="text-xs text-sky-200">
                Digital Campus Portal • {GIFT_INSTITUTION_INFO.location}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenAboutPublic}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
            >
              <Info className="h-3.5 w-3.5" />
              About This Project
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
            >
              {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" />
          <div className="text-xs leading-relaxed sm:text-sm">
            <span className="font-semibold">Portal Mode Notice:</span>{' '}
            {isSupabaseConfigured
              ? 'Supabase Authentication is configured. You can sign in with your institutional account or switch to Local Demo Mode.'
              : 'Running in Local Demonstration Mode (browser localStorage). Supabase Auth schema & client are ready; configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable live authentication.'}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-8">
              {/* Mode Switcher */}
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Access Digital Campus
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {GIFT_INSTITUTION_INFO.vision}
                  </p>
                </div>
                <div className="flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setAuthTab('demo')}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                      authTab === 'demo'
                        ? 'bg-[#0B1E3B] text-white dark:bg-blue-600'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Demo Mode
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthTab('supabase')}
                    className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                      authTab === 'supabase'
                        ? 'bg-[#0B1E3B] text-white dark:bg-blue-600'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Database className="h-3 w-3" />
                    Supabase Auth
                  </button>
                </div>
              </div>

              {authTab === 'supabase' ? (
                isSupabaseConfigured ? (
                  <form onSubmit={handleSupabaseSubmit} className="space-y-4">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Server-Verified Supabase Auth + RLS
                    </div>
                    <div>
                      <label
                        htmlFor="supa-email"
                        className="mb-1.5 block text-xs font-semibold text-slate-600 uppercase dark:text-slate-400"
                      >
                        Institutional Email
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          id="supa-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@gift.edu.in"
                          className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3 pl-9 text-sm dark:border-slate-700 dark:bg-slate-800"
                        />
                      </div>
                    </div>
                    <div>
                      <label
                        htmlFor="supa-pass"
                        className="mb-1.5 block text-xs font-semibold text-slate-600 uppercase dark:text-slate-400"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          id="supa-pass"
                          type="password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3 pl-9 text-sm dark:border-slate-700 dark:bg-slate-800"
                        />
                      </div>
                    </div>

                    {supaStatus && (
                      <p
                        className={`rounded-lg px-3 py-2 text-xs font-medium ${
                          supaStatus.ok
                            ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                        }`}
                      >
                        {supaStatus.text}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={handlePasswordReset}
                        disabled={submitting}
                        className="text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
                      >
                        Forgot password? Send reset link
                      </button>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full rounded-xl bg-[#0B1E3B] px-5 py-3 text-sm font-semibold text-white shadow-xs hover:bg-blue-900 disabled:opacity-60 dark:bg-blue-600"
                    >
                      {submitting ? 'Signing in...' : 'Sign In with Supabase'}
                    </button>
                  </form>
                ) : (
                  <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm dark:border-slate-800 dark:bg-slate-800/50">
                    <h3 className="font-bold text-slate-900 dark:text-white">
                      Supabase Project Not Connected Yet
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      To enable live database-backed authentication and Row Level
                      Security (RLS), configure <code>VITE_SUPABASE_URL</code> and{' '}
                      <code>VITE_SUPABASE_ANON_KEY</code> in your environment variables
                      (see <code>SUPABASE_SETUP.md</code>) and run{' '}
                      <code>supabase/migrations/001_initial_schema.sql</code>.
                    </p>
                    <button
                      type="button"
                      onClick={() => setAuthTab('demo')}
                      className="rounded-lg bg-[#0B1E3B] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900 dark:bg-blue-600"
                    >
                      Continue in Local Demo Mode
                    </button>
                  </div>
                )
              ) : (
                <>
                  <div className="mb-5 grid grid-cols-3 gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                    {(
                      [
                        { id: 'student', label: 'Student', icon: GraduationCap },
                        { id: 'faculty', label: 'Faculty', icon: Users },
                        { id: 'admin', label: 'Admin', icon: UserCheck },
                      ] as const
                    ).map((tab) => {
                      const Icon = tab.icon;
                      const active = selectedRole === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => handleRoleChange(tab.id)}
                          className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                            active
                              ? 'bg-[#0B1E3B] text-white shadow-xs dark:bg-blue-600'
                              : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <form onSubmit={handleDemoSubmit} className="space-y-4">
                    <div>
                      <label className="mb-2 block text-xs font-semibold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                        Select Fictional Demo Profile
                      </label>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {roleAccounts.map((acc) => {
                          const isSelected = activeAccount?.id === acc.id;
                          return (
                            <button
                              key={acc.id}
                              type="button"
                              onClick={() => handleAccountSelect(acc.id)}
                              className={`rounded-xl border p-3.5 text-left transition ${
                                isSelected
                                  ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/20 dark:border-blue-500 dark:bg-blue-950/40'
                                  : 'border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                                  {acc.displayName}
                                </span>
                                <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                  DEMO
                                </span>
                              </div>
                              <p className="mt-0.5 text-xs font-mono text-blue-700 dark:text-blue-300">
                                {acc.identifier}
                              </p>
                              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                {acc.subtitle}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {activeAccount && (
                      <div>
                        <label
                          htmlFor="demo-access-code"
                          className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-600 uppercase dark:text-slate-400"
                        >
                          <span>Fictional Demo Access Code</span>
                          <span className="font-mono text-blue-700 dark:text-blue-300">
                            Code: {activeAccount.demoAccessCode}
                          </span>
                        </label>
                        <div className="relative">
                          <KeyRound className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <input
                            id="demo-access-code"
                            type="text"
                            value={enteredCode}
                            onChange={(e) => setEnteredCode(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3 pl-9 font-mono text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                            placeholder="Enter demo code shown above"
                          />
                        </div>
                      </div>
                    )}

                    {errorMsg && (
                      <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                        {errorMsg}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="w-full rounded-xl bg-[#0B1E3B] px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-700"
                    >
                      Enter {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}{' '}
                      Demo Dashboard
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex items-center gap-2">
                <Building2 className="h-5 w-5 text-[#0B1E3B] dark:text-blue-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Official GIFT Portals
                </h3>
              </div>
              <p className="mb-4 text-xs text-slate-600 dark:text-slate-400">
                Direct verified links to official Gandhi Institute for Technology
                websites:
              </p>
              <div className="space-y-2.5">
                {OFFICIAL_GIFT_RESOURCES.slice(0, 6).map((res) =>
                  isSafeExternalUrl(res.url) ? (
                    <a
                      key={res.id}
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm transition hover:border-blue-300 hover:bg-blue-50/50 dark:border-slate-800 dark:hover:border-blue-700 dark:hover:bg-slate-800/70"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-800 dark:text-slate-100">
                          {res.title}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {res.url}
                        </p>
                      </div>
                      <ExternalLink className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                    </a>
                  ) : null
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-600 shadow-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              <p className="font-semibold text-slate-900 dark:text-white">
                Campus Address (Verified)
              </p>
              <p className="mt-1">{GIFT_INSTITUTION_INFO.campusAddress}</p>
              <p className="mt-1 font-medium">
                Phone: {GIFT_INSTITUTION_INFO.campusPhone}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
