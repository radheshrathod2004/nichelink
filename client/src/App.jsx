import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import UpgradeModal from './components/UpgradeModal';
import ProtectedRoute from './components/ProtectedRoute';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const FeedPage = lazy(() => import('./pages/FeedPage'));
const TribesPage = lazy(() => import('./pages/TribesPage'));
const TribeDetailPage = lazy(() => import('./pages/TribeDetailPage'));
const PostDetailPage = lazy(() => import('./pages/PostDetailPage'));
const MessagesPage = lazy(() => import('./pages/MessagesPage'));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'));
const PricingPage = lazy(() => import('./pages/PricingPage'));
const BillingSuccessPage = lazy(() => import('./pages/BillingSuccessPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const PortalsPage = lazy(() => import('./pages/PortalsPage'));
const PortalDetailPage = lazy(() => import('./pages/PortalDetailPage'));
const RoadmapsPage = lazy(() => import('./pages/RoadmapsPage'));
const RoadmapDetailPage = lazy(() => import('./pages/RoadmapDetailPage'));
const LeaderboardPage = lazy(() => import('./pages/LeaderboardPage'));

const PageLoader = () => (
  <div className="min-h-[60vh] flex items-center justify-center">
    <div className="w-7 h-7 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
  </div>
);

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      <Navbar />
      <div className="flex-1">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/feed" element={<FeedPage />} />
            <Route path="/portals" element={<PortalsPage />} />
            <Route path="/portals/:slug" element={<PortalDetailPage />} />
            <Route path="/roadmaps" element={<RoadmapsPage />} />
            <Route path="/roadmaps/:slug" element={<RoadmapDetailPage />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route path="/tribes" element={<TribesPage />} />
            <Route path="/tribes/:slug" element={<TribeDetailPage />} />
            <Route path="/posts/:id" element={<PostDetailPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/pricing" element={<PricingPage />} />

            <Route
              path="/messages"
              element={
                <ProtectedRoute>
                  <MessagesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/billing/success"
              element={
                <ProtectedRoute>
                  <BillingSuccessPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={['Admin']}>
                  <AdminPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </div>
      <UpgradeModal />
    </div>
  );
}
