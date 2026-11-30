import React, { useState } from 'react';
import { CampusProvider, useCampus } from './context/CampusContext';
import { Layout } from './components/Layout';
import { LoginScreen } from './components/LoginScreen';
import { AboutProjectView } from './components/shared/AboutProjectView';
import { EventsAndCalendarView } from './components/shared/EventsAndCalendarView';
import { ResourcesDirectoryView } from './components/shared/ResourcesDirectoryView';
import { TimetableView } from './components/shared/TimetableView';
import { StudentDashboard } from './components/student/StudentDashboard';
import { StudentProfileView } from './components/student/StudentProfileView';
import { StudentAttendanceView } from './components/student/StudentAttendanceView';
import { FacultyDashboard } from './components/faculty/FacultyDashboard';
import { FacultyAttendanceView } from './components/faculty/FacultyAttendanceView';
import { FacultyClassesView } from './components/faculty/FacultyClassesView';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminUsersView } from './components/admin/AdminUsersView';
import { AdminAcademicsView } from './components/admin/AdminAcademicsView';
import { AdminEventsResourcesView } from './components/admin/AdminEventsResourcesView';
import { AdminLogsAndDataView } from './components/admin/AdminLogsAndDataView';

const CampusRouter: React.FC = () => {
  const { sessionAccount, activeNav } = useCampus();
  const [publicAbout, setPublicAbout] = useState(false);

  if (!sessionAccount) {
    if (publicAbout) {
      return (
        <div className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950">
          <div className="mx-auto max-w-5xl">
            <AboutProjectView onBack={() => setPublicAbout(false)} />
          </div>
        </div>
      );
    }
    return <LoginScreen onOpenAboutPublic={() => setPublicAbout(true)} />;
  }

  const renderSection = () => {
    // Shared routes
    if (activeNav === 'timetable') return <TimetableView />;
    if (activeNav === 'events') return <EventsAndCalendarView />;
    if (activeNav === 'resources') return <ResourcesDirectoryView />;
    if (activeNav === 'about') return <AboutProjectView />;

    // Student routes
    if (sessionAccount.role === 'student') {
      if (activeNav === 'profile') return <StudentProfileView />;
      if (activeNav === 'attendance') return <StudentAttendanceView />;
      return <StudentDashboard />;
    }

    // Faculty routes
    if (sessionAccount.role === 'faculty') {
      if (activeNav === 'profile') return <FacultyClassesView mode="profile" />;
      if (activeNav === 'faculty-attendance') return <FacultyAttendanceView />;
      if (activeNav === 'faculty-classes') return <FacultyClassesView mode="classes" />;
      return <FacultyDashboard />;
    }

    // Admin routes
    if (sessionAccount.role === 'admin') {
      if (activeNav === 'admin-students') return <AdminUsersView mode="students" />;
      if (activeNav === 'admin-faculty') return <AdminUsersView mode="faculty" />;
      if (activeNav === 'admin-academics') return <AdminAcademicsView />;
      if (activeNav === 'admin-events') return <AdminEventsResourcesView />;
      if (activeNav === 'admin-logs') return <AdminLogsAndDataView />;
      return <AdminDashboard />;
    }

    return <StudentDashboard />;
  };

  return <Layout>{renderSection()}</Layout>;
};

export function App() {
  return (
    <CampusProvider>
      <CampusRouter />
    </CampusProvider>
  );
}

export default App;
