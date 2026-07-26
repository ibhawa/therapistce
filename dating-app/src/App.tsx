import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import OnboardingFlow from './components/onboarding/OnboardingFlow';
import AppShell from './components/layout/AppShell';
import DiscoverPage from './pages/DiscoverPage';
import ChatsPage from './pages/ChatsPage';
import ChatPage from './pages/ChatPage';
import ProfilePage from './pages/ProfilePage';

function FullScreenLoader() {
  return (
    <div className="flex h-screen items-center justify-center bg-cloud">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-violet-200 border-t-violet-500" />
    </div>
  );
}

function Entry() {
  const { authUser, needsOnboarding, loading } = useAuth();
  if (loading) return <FullScreenLoader />;
  if (!authUser || needsOnboarding) return <OnboardingFlow />;
  return <Navigate to="/discover" replace />;
}

function RequireProfile({ children }: { children: React.ReactNode }) {
  const { authUser, needsOnboarding, loading } = useAuth();
  if (loading) return <FullScreenLoader />;
  if (!authUser || needsOnboarding) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Entry />} />
      <Route
        element={
          <RequireProfile>
            <AppShell />
          </RequireProfile>
        }
      >
        <Route path="/discover" element={<DiscoverPage />} />
        <Route path="/chats" element={<ChatsPage />} />
        <Route path="/chats/:matchId" element={<ChatPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
