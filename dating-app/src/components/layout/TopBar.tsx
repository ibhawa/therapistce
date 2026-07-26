import { NavLink } from 'react-router-dom';
import { Flame, MessageCircle, User, Crown } from 'lucide-react';

const ITEMS = [
  { to: '/discover', label: 'Discover', icon: Flame },
  { to: '/chats', label: 'Chats', icon: MessageCircle },
  { to: '/profile', label: 'Profile', icon: User },
];

interface Props {
  onUpgrade: () => void;
  isPremium: boolean;
}

export default function TopBar({ onUpgrade, isPremium }: Props) {
  return (
    <header className="sticky top-0 z-40 hidden border-b border-ink/5 bg-white/90 backdrop-blur lg:block">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <div className="flex items-center gap-1.5 text-xl font-extrabold tracking-tight">
          <span className="bg-gradient-to-br from-violet-500 to-coral-500 bg-clip-text text-transparent">Spark</span>
        </div>

        <nav className="flex items-center gap-1">
          {ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  isActive ? 'bg-violet-50 text-violet-700' : 'text-ink/50 hover:text-ink'
                }`
              }
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          onClick={onUpgrade}
          className="btn-primary px-4 py-2 text-sm"
        >
          <Crown size={15} />
          {isPremium ? 'Premium' : 'Get Premium'}
        </button>
      </div>
    </header>
  );
}
