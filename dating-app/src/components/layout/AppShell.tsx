import { useState } from 'react';
import { Outlet, useLocation, matchPath } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import TopBar from './TopBar';
import BottomNav from './BottomNav';
import PaywallModal from '../premium/PaywallModal';

export default function AppShell() {
  const { profile } = useAuth();
  const [showPaywall, setShowPaywall] = useState(false);
  const location = useLocation();

  // An open 1:1 chat is full-screen on mobile — the fixed bottom tab bar
  // would otherwise sit on top of the message composer.
  const isChatConversation = Boolean(matchPath('/chats/:matchId', location.pathname));

  return (
    <div className="min-h-screen bg-cloud">
      <TopBar onUpgrade={() => setShowPaywall(true)} isPremium={Boolean(profile?.isPremium)} />
      <main>
        <Outlet context={{ openPaywall: () => setShowPaywall(true) }} />
      </main>
      {!isChatConversation && <BottomNav />}
      {showPaywall && <PaywallModal onClose={() => setShowPaywall(false)} />}
    </div>
  );
}
