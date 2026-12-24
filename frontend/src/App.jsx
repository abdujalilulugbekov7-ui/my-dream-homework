import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import { PortalTransitionProvider } from './components/common/PortalTransition';
import DashboardLayout from './components/layout/DashboardLayout';
import LoadingSpinner from './components/common/LoadingSpinner';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';

import StudentDashboard from './pages/student/StudentDashboard';
import StudentHomeworks from './pages/student/StudentHomeworks';
import StudentSchedule from './pages/student/StudentSchedule';
import StudentTests from './pages/student/StudentTests';
import StudentResults from './pages/student/StudentResults';
import StudentNotifications from './pages/student/StudentNotifications';
import StudentProfile from './pages/student/StudentProfile';

import TeacherDashboard from './pages/teacher/TeacherDashboard';
import TeacherCreateHomework from './pages/teacher/TeacherCreateHomework';
import TeacherHomeworks from './pages/teacher/TeacherHomeworks';
import TeacherSubmissions from './pages/teacher/TeacherSubmissions';
import TeacherClasses from './pages/teacher/TeacherClasses';
import TeacherTests from './pages/teacher/TeacherTests';
import TeacherResults from './pages/teacher/TeacherResults';
import TeacherAnnouncements from './pages/teacher/TeacherAnnouncements';

import DirectorDashboard from './pages/director/DirectorDashboard';
import DirectorStudents from './pages/director/DirectorStudents';
import DirectorTeachers from './pages/director/DirectorTeachers';
import DirectorClasses from './pages/director/DirectorClasses';
import DirectorSubjects from './pages/director/DirectorSubjects';
import DirectorHomeworks from './pages/director/DirectorHomeworks';
import DirectorReports from './pages/director/DirectorReports';
import DirectorStats from './pages/director/DirectorStats';

function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F7FB] dark:bg-[#090D16]">
        <LoadingSpinner text="Tizim yuklanmoqda..." />
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallback =
      user.role === 'director' ? '/director' : user.role === 'teacher' ? '/teacher' : '/student';
    return <Navigate to={fallback} replace />;
  }
  return children;
}

const router = createBrowserRouter(
  [
    { path: "/", element: <LandingPage /> },
    { path: "/login", element: <LoginPage /> },

    // O‘quvchi paneli
    {
      path: "/student",
      element: (
        <ProtectedRoute allowedRoles={['student']}>
          <DashboardLayout />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <StudentDashboard /> },
        { path: "homeworks", element: <StudentHomeworks /> },
        { path: "schedule", element: <StudentSchedule /> },
        { path: "tests", element: <StudentTests /> },
        { path: "results", element: <StudentResults /> },
        { path: "notifications", element: <StudentNotifications /> },
        { path: "profile", element: <StudentProfile /> },
      ],
    },

    // O‘qituvchi paneli
    {
      path: "/teacher",
      element: (
        <ProtectedRoute allowedRoles={['teacher']}>
          <DashboardLayout />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <TeacherDashboard /> },
        { path: "create-homework", element: <TeacherCreateHomework /> },
        { path: "homeworks", element: <TeacherHomeworks /> },
        { path: "submissions", element: <TeacherSubmissions /> },
        { path: "classes", element: <TeacherClasses /> },
        { path: "tests", element: <TeacherTests /> },
        { path: "results", element: <TeacherResults /> },
        { path: "announcements", element: <TeacherAnnouncements /> },
      ],
    },

    // Direktor paneli
    {
      path: "/director",
      element: (
        <ProtectedRoute allowedRoles={['director']}>
          <DashboardLayout />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <DirectorDashboard /> },
        { path: "students", element: <DirectorStudents /> },
        { path: "teachers", element: <DirectorTeachers /> },
        { path: "classes", element: <DirectorClasses /> },
        { path: "subjects", element: <DirectorSubjects /> },
        { path: "homeworks", element: <DirectorHomeworks /> },
        { path: "reports", element: <DirectorReports /> },
        { path: "statistics", element: <DirectorStats /> },
      ],
    },

    { path: "*", element: <Navigate to="/" replace /> },
  ],
  {
    future: {
      v7_relativeSplatPath: true,
      v7_fetcherPersist: true,
      v7_normalizeFormMethod: true,
      v7_partialHydration: true,
      v7_skipActionErrorRevalidation: true,
    },
  }
);

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <PortalTransitionProvider>
          <AuthProvider>
            <RouterProvider router={router} future={{ v7_startTransition: true }} />
          </AuthProvider>
        </PortalTransitionProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
