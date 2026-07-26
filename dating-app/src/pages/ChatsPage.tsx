import { useAuth } from '../contexts/AuthContext';
import { useMatches } from '../hooks/useMatches';
import ChatsList from '../components/matches/ChatsList';

export default function ChatsPage() {
  const { authUser } = useAuth();
  const { matches, loading } = useMatches(authUser?.id);

  return (
    <div className="mx-auto max-w-2xl px-4 pb-28 pt-6 sm:px-6 lg:pb-10 lg:pt-10">
      <h1 className="mb-5 text-2xl font-extrabold tracking-tight">Chats</h1>
      <ChatsList matches={matches} loading={loading} />
    </div>
  );
}
