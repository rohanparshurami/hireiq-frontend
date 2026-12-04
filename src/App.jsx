import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

// Auth
import Login    from './pages/auth/Login';
import Register from './pages/auth/Register';

// Candidate
import CandidateDashboard from './pages/candidate/Dashboard';
import CandidateJobs      from './pages/candidate/Jobs';
import CandidateResume    from './pages/candidate/Resume';

// Recruiter
import RecruiterDashboard from './pages/recruiter/Dashboard';
import RecruiterJobs      from './pages/recruiter/Jobs';
import PostJob            from './pages/recruiter/PostJob';
import Screening          from './pages/recruiter/Screening';

function AppLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main>{children}</main>
    </div>
  );
}

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'recruiter' ? '/recruiter/dashboard' : '/candidate/dashboard'} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <Routes>
          {/* Public */}
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/"         element={<RootRedirect />} />

          {/* Candidate */}
          <Route path="/candidate/dashboard" element={
            <ProtectedRoute role="candidate">
              <AppLayout><CandidateDashboard /></AppLayout>
            </ProtectedRoute>
          } />
          <Route path="/candidate/jobs" element={
            <ProtectedRoute role="candidate">
              <AppLayout><CandidateJobs /></AppLayout>
            </ProtectedRoute>
          } />
          <Route path="/candidate/resume" element={
            <ProtectedRoute role="candidate">
              <AppLayout><CandidateResume /></AppLayout>
            </ProtectedRoute>
          } />

          {/* Recruiter */}
          <Route path="/recruiter/dashboard" element={
            <ProtectedRoute role="recruiter">
              <AppLayout><RecruiterDashboard /></AppLayout>
            </ProtectedRoute>
          } />
          <Route path="/recruiter/jobs" element={
            <ProtectedRoute role="recruiter">
              <AppLayout><RecruiterJobs /></AppLayout>
            </ProtectedRoute>
          } />
          <Route path="/recruiter/jobs/new" element={
            <ProtectedRoute role="recruiter">
              <AppLayout><PostJob /></AppLayout>
            </ProtectedRoute>
          } />
          <Route path="/recruiter/screening" element={
            <ProtectedRoute role="recruiter">
              <AppLayout><Screening /></AppLayout>
            </ProtectedRoute>
          } />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
