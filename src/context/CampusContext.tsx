import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEMO_ACCOUNTS, INITIAL_CAMPUS_STATE } from '../data/demoSeedData';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import {
  ActivityLog,
  AttendanceSession,
  CampusEvent,
  CampusState,
  DemoAccount,
  FacultyProfile,
  ResourceLink,
  SectionTimetable,
  StudentProfile,
  UserRole,
} from '../types/campus';
import {
  canFacultyMarkClass,
  isSafeExternalUrl,
  sanitizeText,
  stripDangerousKeys,
  validateCampusState,
} from '../utils/security';
import {
  loadCampusState,
  loadSession,
  loadTheme,
  resetCampusState,
  saveCampusState,
  saveSession,
  saveTheme,
} from '../utils/storage';

export type NavSection =
  | 'overview'
  | 'profile'
  | 'timetable'
  | 'attendance'
  | 'events'
  | 'resources'
  | 'faculty-attendance'
  | 'faculty-classes'
  | 'admin-students'
  | 'admin-faculty'
  | 'admin-academics'
  | 'admin-events'
  | 'admin-logs'
  | 'about';

interface CampusContextValue {
  state: CampusState;
  authMode: 'demo' | 'supabase';
  sessionAccount: DemoAccount | null;
  currentStudent: StudentProfile | null;
  currentFaculty: FacultyProfile | null;
  activeNav: NavSection;
  setActiveNav: (nav: NavSection) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  recoveryNotice: boolean;
  dismissRecoveryNotice: () => void;
  loginWithDemoAccount: (accountId: string) => void;
  signInWithSupabase: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; message: string }>;
  sendSupabasePasswordReset: (
    email: string
  ) => Promise<{ ok: boolean; message: string }>;
  logout: () => void;
  saveAttendanceSession: (params: {
    date: string;
    semester: string;
    section: string;
    subjectCode: string;
    subjectName: string;
    records: Record<string, 'present' | 'absent'>;
    correctionReason?: string;
  }) => { ok: boolean; message: string };
  addStudent: (student: Omit<StudentProfile, 'id' | 'isDemoData'>) => void;
  deleteStudent: (id: string) => void;
  addFaculty: (faculty: Omit<FacultyProfile, 'id' | 'isDemoData'>) => void;
  deleteFaculty: (id: string) => void;
  addEvent: (event: Omit<CampusEvent, 'id'>) => void;
  deleteEvent: (id: string) => void;
  addResource: (resource: Omit<ResourceLink, 'id'>) => { ok: boolean; error?: string };
  deleteResource: (id: string) => void;
  addDepartment: (name: string) => void;
  deleteDepartment: (name: string) => void;
  addTimetable: (tt: Omit<SectionTimetable, 'id'>) => void;
  resetAllDemoData: () => void;
  importCampusJson: (jsonText: string) => { ok: boolean; message: string };
  exportCampusJson: () => string;
}

const CampusContext = createContext<CampusContextValue | null>(null);

const ALLOWED_NAVS_BY_ROLE: Record<UserRole, NavSection[]> = {
  student: ['overview', 'profile', 'timetable', 'attendance', 'events', 'resources', 'about'],
  faculty: [
    'overview',
    'profile',
    'timetable',
    'faculty-attendance',
    'faculty-classes',
    'events',
    'resources',
    'about',
  ],
  admin: [
    'overview',
    'admin-students',
    'admin-faculty',
    'admin-academics',
    'admin-events',
    'admin-logs',
    'timetable',
    'events',
    'resources',
    'about',
  ],
};

export const CampusProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [{ state: initialState, recovered }] = useState(() => loadCampusState());
  const [state, setState] = useState<CampusState>(initialState);
  const [recoveryNotice, setRecoveryNotice] = useState(recovered);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [authMode, setAuthMode] = useState<'demo' | 'supabase'>('demo');

  const [sessionAccount, setSessionAccount] = useState<DemoAccount | null>(() => {
    const saved = loadSession();
    if (!saved) return null;
    const found = DEMO_ACCOUNTS.find(
      (a) => a.id === saved.accountId && a.role === saved.role
    );
    return found ?? null;
  });

  const [activeNav, setActiveNavState] = useState<NavSection>('overview');

  useEffect(() => {
    saveCampusState(state);
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // Listen to Supabase Auth session when configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    const hydrateSupabaseUser = async (userId: string, email: string) => {
      if (!supabase) return;
      const [{ data: roleRow }, { data: profileRow }] = await Promise.all([
        supabase.from('user_roles').select('role').eq('user_id', userId).maybeSingle(),
        supabase.from('profiles').select('full_name').eq('id', userId).maybeSingle(),
      ]);

      const role: UserRole =
        roleRow?.role === 'admin' ||
        roleRow?.role === 'faculty' ||
        roleRow?.role === 'student'
          ? roleRow.role
          : 'student';

      setAuthMode('supabase');
      setSessionAccount({
        id: userId,
        role,
        displayName: profileRow?.full_name ?? email.split('@')[0],
        identifier: email,
        department: 'GIFT Autonomous (Supabase Auth)',
        subtitle: `Authenticated ${role.toUpperCase()}`,
        demoAccessCode: '',
      });
    };

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        hydrateSupabaseUser(
          data.session.user.id,
          data.session.user.email ?? 'user@gift.edu.in'
        );
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        hydrateSupabaseUser(
          session.user.id,
          session.user.email ?? 'user@gift.edu.in'
        );
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const setActiveNav = (nav: NavSection) => {
    if (!sessionAccount) return;
    const allowed = ALLOWED_NAVS_BY_ROLE[sessionAccount.role];
    if (allowed.includes(nav)) {
      setActiveNavState(nav);
    } else {
      setActiveNavState('overview');
    }
  };

  const appendLog = (
    prevState: CampusState,
    action: string,
    details: string,
    actorRole: UserRole = sessionAccount?.role ?? 'admin',
    actorName: string = sessionAccount?.displayName ?? 'System'
  ): ActivityLog[] => {
    const entry: ActivityLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      actorRole,
      actorName,
      action,
      details: sanitizeText(details, 250),
    };
    return [entry, ...prevState.activityLogs].slice(0, 100);
  };

  const loginWithDemoAccount = (accountId: string) => {
    const account = DEMO_ACCOUNTS.find((a) => a.id === accountId);
    if (!account) return;
    setAuthMode('demo');
    setSessionAccount(account);
    saveSession({ accountId: account.id, role: account.role });
    setActiveNavState('overview');
    setState((prev) => ({
      ...prev,
      activityLogs: appendLog(
        prev,
        'DEMO_LOGIN',
        `Signed into demo ${account.role} portal as ${account.displayName} (${account.identifier})`,
        account.role,
        account.displayName
      ),
    }));
  };

  const signInWithSupabase = async (
    email: string,
    password: string
  ): Promise<{ ok: boolean; message: string }> => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        ok: false,
        message: 'Supabase environment variables are not configured.',
      };
    }
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      return { ok: false, message: error.message };
    }
    setActiveNavState('overview');
    return { ok: true, message: 'Signed in via Supabase Auth.' };
  };

  const sendSupabasePasswordReset = async (
    email: string
  ): Promise<{ ok: boolean; message: string }> => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        ok: false,
        message: 'Supabase environment variables are not configured.',
      };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin,
    });
    if (error) {
      return { ok: false, message: error.message };
    }
    return {
      ok: true,
      message: 'Password reset link sent if an account exists for that email.',
    };
  };

  const logout = () => {
    if (authMode === 'supabase' && supabase) {
      void supabase.auth.signOut();
    }
    setAuthMode('demo');
    setSessionAccount(null);
    saveSession(null);
    setActiveNavState('overview');
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const currentStudent =
    sessionAccount?.role === 'student'
      ? state.students.find((s) => s.id === sessionAccount.id) ??
        (authMode === 'supabase' ? state.students[0] ?? null : null)
      : null;

  const currentFaculty =
    sessionAccount?.role === 'faculty'
      ? state.faculty.find((f) => f.id === sessionAccount.id) ??
        (authMode === 'supabase' ? state.faculty[0] ?? null : null)
      : null;

  const saveAttendanceSession: CampusContextValue['saveAttendanceSession'] = ({
    date,
    semester,
    section,
    subjectCode,
    subjectName,
    records,
    correctionReason,
  }) => {
    if (sessionAccount?.role !== 'faculty' || !currentFaculty) {
      return { ok: false, message: 'Only authenticated faculty can mark attendance.' };
    }
    if (!canFacultyMarkClass(currentFaculty, semester, section, subjectCode)) {
      return {
        ok: false,
        message: 'Authorization denied: You can only mark attendance for your assigned classes.',
      };
    }

    const sessionId = `${date}__${semester}__${section}__${subjectCode}`;
    const existing = state.attendanceSessions.find((s) => s.id === sessionId);

    if (existing && !correctionReason?.trim()) {
      return {
        ok: false,
        message:
          'Attendance for this class, subject, and date already exists. Provide a correction reason to update it.',
      };
    }

    setState((prev) => {
      const idx = prev.attendanceSessions.findIndex((s) => s.id === sessionId);
      let updatedSessions: AttendanceSession[];
      if (idx >= 0) {
        const old = prev.attendanceSessions[idx];
        let changesCount = 0;
        for (const [stuId, status] of Object.entries(records)) {
          if (old.records[stuId] !== status) changesCount++;
        }
        const updated: AttendanceSession = {
          ...old,
          records: { ...records },
          corrections: [
            ...old.corrections,
            {
              timestamp: new Date().toISOString(),
              editedBy: currentFaculty.name,
              reason: sanitizeText(correctionReason || 'Authorized correction', 200),
              changesCount,
            },
          ],
        };
        updatedSessions = [...prev.attendanceSessions];
        updatedSessions[idx] = updated;
      } else {
        const created: AttendanceSession = {
          id: sessionId,
          date,
          semester,
          section,
          subjectCode,
          subjectName,
          facultyId: currentFaculty.id,
          facultyName: currentFaculty.name,
          records: { ...records },
          createdAt: new Date().toISOString(),
          corrections: [],
          isDemoData: true,
        };
        updatedSessions = [created, ...prev.attendanceSessions];
      }

      return {
        ...prev,
        attendanceSessions: updatedSessions,
        activityLogs: appendLog(
          prev,
          idx >= 0 ? 'ATTENDANCE_CORRECTED' : 'ATTENDANCE_SAVED',
          `${subjectCode} (${semester} - ${section}) on ${date}`
        ),
      };
    });

    return {
      ok: true,
      message: existing
        ? 'Demo attendance record updated and logged in correction history.'
        : 'Demo attendance record saved locally.',
    };
  };

  const addStudent: CampusContextValue['addStudent'] = (student) => {
    if (sessionAccount?.role !== 'admin') return;
    const newStu: StudentProfile = {
      ...student,
      id: `stu-${Date.now()}`,
      name: sanitizeText(student.name, 80),
      registrationNumber: sanitizeText(student.registrationNumber, 40),
      email: sanitizeText(student.email, 100),
      isDemoData: true,
    };
    setState((prev) => ({
      ...prev,
      students: [newStu, ...prev.students],
      activityLogs: appendLog(
        prev,
        'ADMIN_ADD_STUDENT',
        `Added demo student ${newStu.name} (${newStu.registrationNumber})`
      ),
    }));
  };

  const deleteStudent = (id: string) => {
    if (sessionAccount?.role !== 'admin') return;
    setState((prev) => {
      const target = prev.students.find((s) => s.id === id);
      return {
        ...prev,
        students: prev.students.filter((s) => s.id !== id),
        activityLogs: appendLog(
          prev,
          'ADMIN_DELETE_STUDENT',
          `Removed demo student ${target?.name ?? id}`
        ),
      };
    });
  };

  const addFaculty: CampusContextValue['addFaculty'] = (faculty) => {
    if (sessionAccount?.role !== 'admin') return;
    const newFac: FacultyProfile = {
      ...faculty,
      id: `fac-${Date.now()}`,
      name: sanitizeText(faculty.name, 80),
      facultyCode: sanitizeText(faculty.facultyCode, 40),
      email: sanitizeText(faculty.email, 100),
      isDemoData: true,
    };
    setState((prev) => ({
      ...prev,
      faculty: [newFac, ...prev.faculty],
      activityLogs: appendLog(
        prev,
        'ADMIN_ADD_FACULTY',
        `Added demo faculty ${newFac.name} (${newFac.facultyCode})`
      ),
    }));
  };

  const deleteFaculty = (id: string) => {
    if (sessionAccount?.role !== 'admin') return;
    setState((prev) => {
      const target = prev.faculty.find((f) => f.id === id);
      return {
        ...prev,
        faculty: prev.faculty.filter((f) => f.id !== id),
        activityLogs: appendLog(
          prev,
          'ADMIN_DELETE_FACULTY',
          `Removed demo faculty ${target?.name ?? id}`
        ),
      };
    });
  };

  const addEvent: CampusContextValue['addEvent'] = (event) => {
    if (sessionAccount?.role !== 'admin') return;
    const safeUrl =
      event.sourceUrl && isSafeExternalUrl(event.sourceUrl)
        ? event.sourceUrl.trim()
        : undefined;
    const newEvent: CampusEvent = {
      ...event,
      id: `evt-${Date.now()}`,
      title: sanitizeText(event.title, 120),
      venue: sanitizeText(event.venue, 120),
      description: sanitizeText(event.description, 400),
      sourceUrl: safeUrl,
    };
    setState((prev) => ({
      ...prev,
      events: [newEvent, ...prev.events],
      activityLogs: appendLog(
        prev,
        'ADMIN_ADD_EVENT',
        `Added ${newEvent.category} event: ${newEvent.title}`
      ),
    }));
  };

  const deleteEvent = (id: string) => {
    if (sessionAccount?.role !== 'admin') return;
    setState((prev) => {
      const target = prev.events.find((e) => e.id === id);
      return {
        ...prev,
        events: prev.events.filter((e) => e.id !== id),
        activityLogs: appendLog(
          prev,
          'ADMIN_DELETE_EVENT',
          `Deleted event ${target?.title ?? id}`
        ),
      };
    });
  };

  const addResource: CampusContextValue['addResource'] = (resource) => {
    if (sessionAccount?.role !== 'admin') {
      return { ok: false, error: 'Unauthorized' };
    }
    if (!isSafeExternalUrl(resource.url)) {
      return { ok: false, error: 'URL must start with https:// or http://' };
    }
    const newRes: ResourceLink = {
      ...resource,
      id: `res-${Date.now()}`,
      title: sanitizeText(resource.title, 100),
      url: resource.url.trim(),
      description: sanitizeText(resource.description, 250),
    };
    setState((prev) => ({
      ...prev,
      resources: [newRes, ...prev.resources],
      activityLogs: appendLog(
        prev,
        'ADMIN_ADD_RESOURCE',
        `Added resource link: ${newRes.title}`
      ),
    }));
    return { ok: true };
  };

  const deleteResource = (id: string) => {
    if (sessionAccount?.role !== 'admin') return;
    setState((prev) => ({
      ...prev,
      resources: prev.resources.filter((r) => r.id !== id),
      activityLogs: appendLog(prev, 'ADMIN_DELETE_RESOURCE', `Removed resource ${id}`),
    }));
  };

  const addDepartment = (name: string) => {
    if (sessionAccount?.role !== 'admin') return;
    const clean = sanitizeText(name, 100);
    if (!clean) return;
    setState((prev) => {
      if (prev.departments.includes(clean)) return prev;
      return {
        ...prev,
        departments: [...prev.departments, clean],
        activityLogs: appendLog(prev, 'ADMIN_ADD_DEPARTMENT', `Added department: ${clean}`),
      };
    });
  };

  const deleteDepartment = (name: string) => {
    if (sessionAccount?.role !== 'admin') return;
    setState((prev) => ({
      ...prev,
      departments: prev.departments.filter((d) => d !== name),
      activityLogs: appendLog(prev, 'ADMIN_DELETE_DEPARTMENT', `Removed department: ${name}`),
    }));
  };

  const addTimetable = (tt: Omit<SectionTimetable, 'id'>) => {
    if (sessionAccount?.role !== 'admin') return;
    const newTt: SectionTimetable = {
      ...tt,
      id: `tt-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      timetables: [newTt, ...prev.timetables],
      activityLogs: appendLog(
        prev,
        'ADMIN_ADD_TIMETABLE',
        `Added timetable for ${tt.programme} ${tt.semester} - ${tt.section}`
      ),
    }));
  };

  const resetAllDemoData = () => {
    if (sessionAccount?.role !== 'admin') return;
    const fresh = resetCampusState();
    setState({
      ...INITIAL_CAMPUS_STATE,
      ...fresh,
      activityLogs: appendLog(
        fresh,
        'ADMIN_RESET_DEMO_DATA',
        'Reset all local demonstration data to initial defaults.'
      ),
    });
  };

  const importCampusJson = (jsonText: string): { ok: boolean; message: string } => {
    if (sessionAccount?.role !== 'admin') {
      return { ok: false, message: 'Unauthorized' };
    }
    try {
      const parsed = stripDangerousKeys(JSON.parse(jsonText));
      if (!validateCampusState(parsed)) {
        return {
          ok: false,
          message:
            'Invalid JSON structure or unsafe URL detected. Import aborted.',
        };
      }
      setState({
        ...parsed,
        activityLogs: appendLog(
          parsed,
          'ADMIN_IMPORT_JSON',
          'Imported demonstration campus dataset via JSON.'
        ),
      });
      return { ok: true, message: 'Campus demo dataset imported successfully.' };
    } catch {
      return { ok: false, message: 'Malformed JSON file.' };
    }
  };

  const exportCampusJson = () => JSON.stringify(state, null, 2);

  return (
    <CampusContext.Provider
      value={{
        state,
        authMode,
        sessionAccount,
        currentStudent,
        currentFaculty,
        activeNav,
        setActiveNav,
        theme,
        toggleTheme,
        recoveryNotice,
        dismissRecoveryNotice: () => setRecoveryNotice(false),
        loginWithDemoAccount,
        signInWithSupabase,
        sendSupabasePasswordReset,
        logout,
        saveAttendanceSession,
        addStudent,
        deleteStudent,
        addFaculty,
        deleteFaculty,
        addEvent,
        deleteEvent,
        addResource,
        deleteResource,
        addDepartment,
        deleteDepartment,
        addTimetable,
        resetAllDemoData,
        importCampusJson,
        exportCampusJson,
      }}
    >
      {children}
    </CampusContext.Provider>
  );
};

export function useCampus(): CampusContextValue {
  const ctx = useContext(CampusContext);
  if (!ctx) {
    throw new Error('useCampus must be used inside CampusProvider');
  }
  return ctx;
}
