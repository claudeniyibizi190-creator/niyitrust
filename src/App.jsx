import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import ApplicantLayout from './components/ApplicantLayout';
import InstitutionLayout from './components/InstitutionLayout';

import Landing from './pages/Landing';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Onboarding from './pages/applicant/Onboarding';
import ApplicantDashboard from './pages/applicant/Dashboard';
import DocumentVault from './pages/applicant/DocumentVault';
import AIReview from './pages/applicant/AIReview';
import TrustScorePage from './pages/applicant/TrustScore';
import ShareProfile from './pages/applicant/ShareProfile';
import InstitutionDashboard from './pages/institution/Dashboard';
import ApplicantReport from './pages/institution/ApplicantReport';
import PublicProfile from './pages/PublicProfile';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile/:token" element={<PublicProfile />} />

          {/* Applicant onboarding */}
          <Route
            path="/onboarding"
            element={
              <PrivateRoute role="applicant">
                <Onboarding />
              </PrivateRoute>
            }
          />

          {/* Applicant app */}
          <Route
            path="/app"
            element={
              <PrivateRoute role="applicant">
                <ApplicantLayout />
              </PrivateRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<ApplicantDashboard />} />
            <Route path="vault" element={<DocumentVault />} />
            <Route path="review" element={<AIReview />} />
            <Route path="score" element={<TrustScorePage />} />
            <Route path="share" element={<ShareProfile />} />
          </Route>

          {/* Institution */}
          <Route
            path="/institution"
            element={
              <PrivateRoute role="institution">
                <InstitutionLayout />
              </PrivateRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<InstitutionDashboard />} />
            <Route path="report/:token" element={<ApplicantReport />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
