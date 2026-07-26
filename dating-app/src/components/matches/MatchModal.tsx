import { useNavigate } from 'react-router-dom';
import { Profile } from '../../types';

interface Props {
  you: Profile;
  match: Profile;
  matchId: string;
  onClose: () => void;
}

export default function MatchModal({ you, match, matchId, onClose }: Props) {
  const navigate = useNavigate();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-violet-900/90 to-coral-800/90 p-6 animate-fade-in">
      <div className="w-full max-w-sm text-center text-white animate-pop-in">
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-white/80">It's a match!</p>
        <h2 className="mt-2 text-3xl font-extrabold">You and {match.fullName} liked each other</h2>

        <div className="mt-8 flex items-center justify-center">
          <img
            src={you.photos[0]}
            alt={you.fullName}
            className="h-28 w-28 -rotate-6 rounded-full border-4 border-white object-cover shadow-pop"
          />
          <img
            src={match.photos[0]}
            alt={match.fullName}
            className="-ml-6 h-28 w-28 rotate-6 rounded-full border-4 border-white object-cover shadow-pop"
          />
        </div>

        <div className="mt-10 space-y-3">
          <button
            type="button"
            onClick={() => navigate(`/chats/${matchId}`)}
            className="btn-primary w-full py-3.5 text-base"
          >
            Send a message
          </button>
          <button
            type="button"
            onClick={onClose}
            className="btn w-full border-2 border-white/40 py-3.5 text-base text-white hover:bg-white/10"
          >
            Keep swiping
          </button>
        </div>
      </div>
    </div>
  );
}
