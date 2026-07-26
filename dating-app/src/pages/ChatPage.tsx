import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useMatches } from '../hooks/useMatches';
import ChatWindow from '../components/matches/ChatWindow';

export default function ChatPage() {
  const { matchId } = useParams();
  const { authUser } = useAuth();
  const { matches, loading, refresh } = useMatches(authUser?.id);
  const navigate = useNavigate();

  const match = matches.find((m) => m.id === matchId);

  if (loading && !match) {
    return <div className="flex h-[60vh] items-center justify-center text-ink/40">Loading chat…</div>;
  }

  if (!match) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-3 text-center">
        <p className="font-bold">This match is no longer available.</p>
        <button type="button" onClick={() => navigate('/chats')} className="btn-secondary px-5 py-2.5">
          Back to chats
        </button>
      </div>
    );
  }

  if (!authUser) return null;

  return (
    <div className="mx-auto max-w-2xl lg:px-6 lg:py-10">
      <ChatWindow
        match={match}
        currentUserId={authUser.id}
        onBlocked={() => {
          refresh();
          navigate('/chats');
        }}
      />
    </div>
  );
}
