import { Heart, X } from 'lucide-react';
import { ProfileWithDistance } from '../../types';
import ProfileMedia from './ProfileMedia';

interface Props {
  profiles: ProfileWithDistance[];
  onSwipe: (profile: ProfileWithDistance, direction: 'like' | 'pass') => void;
  onBlocked: (id: string) => void;
}

export default function DiscoveryGrid({ profiles, onSwipe, onBlocked }: Props) {
  if (profiles.length === 0) {
    return (
      <div className="flex h-80 flex-col items-center justify-center gap-2 rounded-xl3 bg-white text-center shadow-card">
        <p className="text-lg font-bold">You're all caught up</p>
        <p className="text-sm text-ink/60">Try widening your distance filter to see more people.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-5 lg:grid-cols-3 xl:grid-cols-4">
      {profiles.map((profile) => (
        <div key={profile.id} className="group flex flex-col overflow-hidden rounded-xl3 bg-white shadow-card transition-transform hover:-translate-y-1">
          <div className="relative aspect-[4/5]">
            <ProfileMedia profile={profile} onBlocked={() => onBlocked(profile.id)} />
          </div>
          <div className="flex items-center justify-center gap-3 p-3">
            <button
              type="button"
              onClick={() => onSwipe(profile, 'pass')}
              className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-ink/10 text-coral-500 transition-colors hover:bg-coral-50 active:scale-90"
              aria-label={`Pass on ${profile.fullName}`}
            >
              <X size={20} strokeWidth={2.5} />
            </button>
            <button
              type="button"
              onClick={() => onSwipe(profile, 'like')}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-coral-500 text-white transition-transform active:scale-90"
              aria-label={`Like ${profile.fullName}`}
            >
              <Heart size={18} fill="currentColor" strokeWidth={0} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
