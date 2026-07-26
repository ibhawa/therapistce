import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion';
import { ProfileWithDistance } from '../../types';
import ProfileMedia from './ProfileMedia';

interface Props {
  profile: ProfileWithDistance;
  isTop: boolean;
  stackDepth: number;
  onSwipe: (direction: 'like' | 'pass') => void;
  onBlocked: () => void;
}

const SWIPE_THRESHOLD = 120;

export default function SwipeCard({ profile, isTop, stackDepth, onSwipe, onBlocked }: Props) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-300, 300], [-18, 18]);
  const likeOpacity = useTransform(x, [20, 120], [0, 1]);
  const passOpacity = useTransform(x, [-120, -20], [1, 0]);

  function handleDragEnd(_: any, info: PanInfo) {
    if (info.offset.x > SWIPE_THRESHOLD) onSwipe('like');
    else if (info.offset.x < -SWIPE_THRESHOLD) onSwipe('pass');
  }

  const scale = 1 - Math.min(stackDepth, 2) * 0.04;
  const translateY = Math.min(stackDepth, 2) * 10;

  const exitVariant = (direction: 'like' | 'pass' | undefined) => ({
    x: direction === 'pass' ? -500 : 500,
    rotate: direction === 'pass' ? -20 : 20,
    opacity: 0,
    transition: { duration: 0.3 },
  });

  return (
    <motion.div
      className="absolute inset-0"
      style={isTop ? { x, rotate } : undefined}
      animate={!isTop ? { scale, y: translateY } : undefined}
      exit="exit"
      variants={{ exit: exitVariant }}
      drag={isTop ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.7}
      onDragEnd={handleDragEnd}
      whileTap={isTop ? { cursor: 'grabbing' } : undefined}
    >
      <ProfileMedia profile={profile} onBlocked={onBlocked} interactive={isTop} />

      {isTop && (
        <>
          <motion.div
            style={{ opacity: likeOpacity }}
            className="pointer-events-none absolute left-6 top-8 -rotate-12 rounded-xl border-4 border-emerald-400 px-4 py-1.5 text-2xl font-extrabold text-emerald-400"
          >
            LIKE
          </motion.div>
          <motion.div
            style={{ opacity: passOpacity }}
            className="pointer-events-none absolute right-6 top-8 rotate-12 rounded-xl border-4 border-coral-500 px-4 py-1.5 text-2xl font-extrabold text-coral-500"
          >
            NOPE
          </motion.div>
        </>
      )}
    </motion.div>
  );
}
