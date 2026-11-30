import {
  CampusState,
  FacultyProfile,
  UserRole,
} from '../types/campus';

/**
 * Validates that an external URL uses http:// or https:// only.
 * Blocks javascript:, data:, vbscript:, and relative protocol tricks.
 */
export function isSafeExternalUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Normalizes and bounds user-entered text to prevent oversized localStorage payloads
 * and strip ASCII control characters.
 */
export function sanitizeText(input: string, maxLength = 300): string {
  if (typeof input !== 'string') return '';
  // eslint-disable-next-line no-control-regex
  return input.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

/**
 * Strips dangerous prototype-pollution keys from parsed JSON objects.
 */
export function stripDangerousKeys<T>(obj: T): T {
  if (Array.isArray(obj)) {
    return obj.map((item) => stripDangerousKeys(item)) as unknown as T;
  }
  if (obj !== null && typeof obj === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        continue;
      }
      clean[key] = stripDangerousKeys(value);
    }
    return clean as T;
  }
  return obj;
}

/**
 * Validates an imported JSON object matches the expected CampusState shape.
 */
export function validateCampusState(raw: unknown): raw is CampusState {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
  const obj = raw as Record<string, unknown>;
  const requiredArrays = [
    'students',
    'faculty',
    'departments',
    'semesters',
    'timetables',
    'attendanceSessions',
    'events',
    'resources',
    'activityLogs',
  ];
  for (const key of requiredArrays) {
    if (!Array.isArray(obj[key])) return false;
  }
  // Verify resource URLs on import to prevent malicious javascript: links
  for (const res of obj.resources as Array<Record<string, unknown>>) {
    if (typeof res?.url !== 'string' || !isSafeExternalUrl(res.url)) {
      return false;
    }
  }
  return true;
}

/**
 * Application-level authorization helpers (Demo Flow Enforcement).
 * Note: Frontend checks do NOT replace server-side RBAC in production.
 */
export function canViewStudentRecord(
  currentRole: UserRole | null,
  currentUserId: string | null,
  targetStudentId: string
): boolean {
  if (!currentRole || !currentUserId) return false;
  if (currentRole === 'admin' || currentRole === 'faculty') return true;
  return currentRole === 'student' && currentUserId === targetStudentId;
}

export function canFacultyMarkClass(
  faculty: FacultyProfile | undefined,
  semester: string,
  section: string,
  subjectCode: string
): boolean {
  if (!faculty) return false;
  return faculty.assignedClasses.some(
    (c) =>
      c.semester === semester &&
      c.section === section &&
      c.subjectCode === subjectCode
  );
}

/**
 * Escapes CSV formula injection characters (=, +, -, @, tab, CR)
 * before exporting user-controlled fields to CSV.
 */
export function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  const formulaSafe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${formulaSafe.replace(/"/g, '""')}"`;
}
