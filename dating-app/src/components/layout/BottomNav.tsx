import { NavLink } from 'react-router-dom';
import { Flame, MessageCircle, User } from 'lucide-react';

const ITEMS = [
  { to: '/discover', label: 'Discover', icon: Flame },
  { to: '/chats', label: 'Chats', icon: MessageCircle },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/5 bg-white/95 backdrop-blur pb-[env(safe-area-inset-bottom)] lg:hidden">
      <div className="mx-auto flex max-w-2xl items-center justify-around px-4 py-2">
        {ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 rounded-2xl px-5 py-1.5 text-xs font-semibold transition-colors ${
                isActive ? 'text-coral-500' : 'text-ink/40'
              }`
            }
          >
            <Icon size={22} />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
