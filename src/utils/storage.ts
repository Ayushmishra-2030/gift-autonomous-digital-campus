import { INITIAL_CAMPUS_STATE } from '../data/demoSeedData';
import { CampusState, UserRole } from '../types/campus';
import { stripDangerousKeys, validateCampusState } from './security';

const STORAGE_KEY = 'gift_campus_demo_state_v1';
const SESSION_KEY = 'gift_campus_demo_session_v1';
const THEME_KEY = 'gift_campus_theme_v1';

export interface PersistedSession {
  accountId: string;
  role: UserRole;
}

export function loadCampusState(): { state: CampusState; recovered: boolean } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { state: INITIAL_CAMPUS_STATE, recovered: false };
    }
    const parsed = stripDangerousKeys(JSON.parse(raw));
    if (!validateCampusState(parsed)) {
      localStorage.removeItem(STORAGE_KEY);
      return { state: INITIAL_CAMPUS_STATE, recovered: true };
    }
    return { state: parsed, recovered: false };
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return { state: INITIAL_CAMPUS_STATE, recovered: true };
  }
}

export function saveCampusState(state: CampusState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors gracefully in demo mode
  }
}

export function resetCampusState(): CampusState {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_CAMPUS_STATE));
  return INITIAL_CAMPUS_STATE;
}

export function loadSession(): PersistedSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = stripDangerousKeys(JSON.parse(raw)) as Partial<PersistedSession>;
    if (
      typeof parsed.accountId === 'string' &&
      (parsed.role === 'student' ||
        parsed.role === 'faculty' ||
        parsed.role === 'admin')
    ) {
      return { accountId: parsed.accountId, role: parsed.role };
    }
    localStorage.removeItem(SESSION_KEY);
    return null;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function saveSession(session: PersistedSession | null): void {
  if (!session) {
    localStorage.removeItem(SESSION_KEY);
    return;
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function loadTheme(): 'light' | 'dark' {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}
