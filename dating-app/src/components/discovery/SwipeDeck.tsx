import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Heart, X } from 'lucide-react';
import { ProfileWithDistance } from '../../types';
import SwipeCard from './SwipeCard';

interface Props {
  profiles: ProfileWithDistance[];
  onSwipe: (profile: ProfileWithDistance, direction: 'like' | 'pass') => void;
  onBlocked: (id: string) => void;
}

export default function SwipeDeck({ profiles, onSwipe, onBlocked }: Props) {
  const [lastDirection, setLastDirection] = useState<'like' | 'pass' | undefined>(undefined);
  const visible = profiles.slice(0, 3);
  const top = visible[0];

  function handleSwipe(direction: 'like' | 'pass') {
    if (!top) return;
    setLastDirection(direction);
    onSwipe(top, direction);
  }

  if (!top) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 rounded-xl3 bg-white p-8 text-center shadow-card">
        <p className="text-lg font-bold">You're all caught up</p>
        <p className="text-sm text-ink/60">Try widening your distance filter to see more people.</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="relative flex-1">
        <AnimatePresence custom={lastDirection}>
          {visible
            .slice()
            .reverse()
            .map((profile, idx) => (
              <SwipeCard
                key={profile.id}
                profile={profile}
                isTop={profile.id === top.id}
                stackDepth={visible.length - 1 - idx}
                onSwipe={(direction) => {
                  setLastDirection(direction);
                  onSwipe(profile, direction);
                }}
                onBlocked={() => onBlocked(profile.id)}
              />
            ))}
        </AnimatePresence>
      </div>

      <div className="mt-4 flex items-center justify-center gap-6">
        <button
          type="button"
          onClick={() => handleSwipe('pass')}
          className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-coral-500 shadow-card active:scale-90 transition-transform"
          aria-label="Pass"
        >
          <X size={28} strokeWidth={2.5} />
        </button>
        <button
          type="button"
          onClick={() => handleSwipe('like')}
          className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-coral-500 text-white shadow-pop active:scale-90 transition-transform"
          aria-label="Like"
        >
          <Heart size={28} fill="currentColor" strokeWidth={0} />
        </button>
      </div>
    </div>
  );
}
