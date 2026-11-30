export type UserRole = 'student' | 'faculty' | 'admin';

export interface DemoAccount {
  id: string;
  role: UserRole;
  displayName: string;
  identifier: string; // e.g., Demo Reg No or Faculty ID
  department: string;
  subtitle: string;
  demoAccessCode: string; // Fictional demo-only code, never a real credential
}

export interface StudentProfile {
  id: string;
  name: string;
  registrationNumber: string;
  department: string;
  programme: string;
  academicYear: string;
  semester: string;
  section: string;
  email: string;
  avatarInitials: string;
  avatarColor: string;
  isDemoData: true;
}

export interface FacultyProfile {
  id: string;
  facultyCode: string;
  name: string;
  designation: string;
  department: string;
  specialization: string;
  email: string;
  assignedClasses: AssignedClass[];
  isDemoData: true;
}

export interface AssignedClass {
  semester: string;
  section: string;
  subjectCode: string;
  subjectName: string;
}

export type DayOfWeek =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday';

export type SlotType = 'theory' | 'lab' | 'break' | 'free';

export interface TimetableSlot {
  id: string;
  day: DayOfWeek;
  timeRange: string; // e.g., "09:30 - 10:30"
  subjectCode: string;
  subjectName: string;
  facultyName: string;
  room: string;
  type: SlotType;
}

export interface SectionTimetable {
  id: string;
  programme: string;
  semester: string;
  section: string;
  sourceLabel: string;
  sourceUrl: string;
  lastUpdatedLabel: string;
  isSampleDemo: boolean;
  slots: TimetableSlot[];
}

export interface AttendanceCorrection {
  timestamp: string;
  editedBy: string;
  reason: string;
  changesCount: number;
}

export interface AttendanceSession {
  id: string; // `${date}__${semester}__${section}__${subjectCode}`
  date: string; // YYYY-MM-DD
  semester: string;
  section: string;
  subjectCode: string;
  subjectName: string;
  facultyId: string;
  facultyName: string;
  records: Record<string, 'present' | 'absent'>; // keyed by studentId
  createdAt: string;
  corrections: AttendanceCorrection[];
  isDemoData: true;
}

export type EventCategory =
  | 'Technical'
  | 'Cultural'
  | 'Workshop'
  | 'Seminar'
  | 'Sports'
  | 'Examination'
  | 'Holiday'
  | 'Academic';

export interface CampusEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD or descriptive
  time: string;
  venue: string;
  description: string;
  category: EventCategory;
  verificationStatus: 'verified_institutional' | 'demo_sample' | 'admin_demo';
  sourceLabel: string;
  sourceUrl?: string;
}

export interface ResourceLink {
  id: string;
  title: string;
  url: string;
  category:
    | 'Timetables'
    | 'Academic'
    | 'CMS & ERP'
    | 'Examinations'
    | 'Campus Life'
    | 'Official Portals';
  description: string;
  verified: boolean;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  actorRole: UserRole;
  actorName: string;
  action: string;
  details: string;
}

export interface CampusState {
  students: StudentProfile[];
  faculty: FacultyProfile[];
  departments: string[];
  semesters: string[];
  timetables: SectionTimetable[];
  attendanceSessions: AttendanceSession[];
  events: CampusEvent[];
  resources: ResourceLink[];
  activityLogs: ActivityLog[];
}
