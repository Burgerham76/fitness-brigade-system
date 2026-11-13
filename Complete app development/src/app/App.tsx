import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { ThemeProvider } from 'next-themes';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Toaster } from './components/ui/sonner';
import { LoginPage } from './components/LoginPage';
import { DashboardLayout } from './components/layouts/DashboardLayout';
import { ProfilePage } from './pages/shared/ProfilePage';

import { StaffDashboard } from './pages/staff/StaffDashboard';
import { MemberRegistration } from './pages/staff/MemberRegistration';
import { MemberList } from './pages/staff/MemberList';
import { Attendance } from './pages/staff/Attendance';
import { TrainerSchedules } from './pages/staff/TrainerSchedules';
import { Payments } from './pages/staff/Payments';
import { Enrollments } from './pages/staff/Enrollments';

import { OwnerDashboard } from './pages/owner/OwnerDashboard';
import { Analytics } from './pages/owner/Analytics';
import { RevenueFinancials } from './pages/owner/RevenueFinancials';

import { MemberDashboard } from './pages/member/MemberDashboard';
import { PaymentSubmission } from './pages/member/PaymentSubmission';
import { Enrollment } from './pages/member/Enrollment';
import { AIWorkout } from './pages/member/AIWorkout';
import { Notifications } from './pages/member/Notifications';

import { TrainerDashboard } from './pages/trainer/TrainerDashboard';
import { TrainerSchedule } from './pages/trainer/TrainerSchedule';
import { EnrollmentRequests } from './pages/trainer/EnrollmentRequests';
import { ActiveClients } from './pages/trainer/ActiveClients';

import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminStaffAccounts } from './pages/admin/AdminStaffAccounts';
import { AdminMemberList } from './pages/admin/AdminMemberList';
import { AdminMemberRegistration } from './pages/admin/AdminMemberRegistration';
import { AdminAttendance } from './pages/admin/AdminAttendance';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <DashboardLayout>{children}</DashboardLayout>;
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />

      {/* Profile — accessible for all authenticated roles */}
      {user && (
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      )}

      {user?.role === 'staff' && (
        <>
          <Route path="/dashboard" element={<ProtectedRoute><StaffDashboard /></ProtectedRoute>} />
          <Route path="/members" element={<ProtectedRoute><MemberList /></ProtectedRoute>} />
          <Route path="/members/register" element={<ProtectedRoute><MemberRegistration /></ProtectedRoute>} />
          <Route path="/attendance" element={<ProtectedRoute><Attendance /></ProtectedRoute>} />
          <Route path="/schedules" element={<ProtectedRoute><TrainerSchedules /></ProtectedRoute>} />
          <Route path="/payments" element={<ProtectedRoute><Payments /></ProtectedRoute>} />
          <Route path="/enrollments" element={<ProtectedRoute><Enrollments /></ProtectedRoute>} />
        </>
      )}

      {user?.role === 'owner' && (
        <>
          <Route path="/dashboard" element={<ProtectedRoute><OwnerDashboard /></ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
          <Route path="/financials" element={<ProtectedRoute><RevenueFinancials /></ProtectedRoute>} />
        </>
      )}

      {user?.role === 'member' && (
        <>
          <Route path="/dashboard" element={<ProtectedRoute><MemberDashboard /></ProtectedRoute>} />
          <Route path="/pay" element={<ProtectedRoute><PaymentSubmission /></ProtectedRoute>} />
          <Route path="/enroll" element={<ProtectedRoute><Enrollment /></ProtectedRoute>} />
          <Route path="/workout" element={<ProtectedRoute><AIWorkout /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
        </>
      )}

      {user?.role === 'trainer' && (
        <>
          <Route path="/dashboard" element={<ProtectedRoute><TrainerDashboard /></ProtectedRoute>} />
          <Route path="/schedule" element={<ProtectedRoute><TrainerSchedule /></ProtectedRoute>} />
          <Route path="/requests" element={<ProtectedRoute><EnrollmentRequests /></ProtectedRoute>} />
          <Route path="/clients" element={<ProtectedRoute><ActiveClients /></ProtectedRoute>} />
        </>
      )}

      {user?.role === 'admin' && (
        <>
          <Route path="/dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
          <Route path="/members" element={<ProtectedRoute><AdminMemberList /></ProtectedRoute>} />
          <Route path="/members/register" element={<ProtectedRoute><AdminMemberRegistration /></ProtectedRoute>} />
          <Route path="/attendance" element={<ProtectedRoute><AdminAttendance /></ProtectedRoute>} />
          <Route path="/schedules" element={<ProtectedRoute><TrainerSchedules /></ProtectedRoute>} />
          <Route path="/payments" element={<ProtectedRoute><Payments /></ProtectedRoute>} />
          <Route path="/enrollments" element={<ProtectedRoute><Enrollments /></ProtectedRoute>} />
          <Route path="/staff-accounts" element={<ProtectedRoute><AdminStaffAccounts /></ProtectedRoute>} />
        </>
      )}

      <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
      <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light">
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
          <Toaster />
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
