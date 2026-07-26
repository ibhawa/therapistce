import { useNavigate } from 'react-router-dom';
import { Match } from '../../types';

interface Props {
  matches: Match[];
  loading: boolean;
}

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

export default function ChatsList({ matches, loading }: Props) {
  const navigate = useNavigate();

  if (loading) {
    return <div className="py-16 text-center text-ink/40">Loading your matches…</div>;
  }

  if (matches.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-bold">No matches yet</p>
        <p className="mt-1 text-sm text-ink/60">Keep swiping — your matches will show up here.</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-ink/5 rounded-xl3 bg-white shadow-card">
      {matches.map((m) => (
        <button
          key={m.id}
          type="button"
          onClick={() => navigate(`/chats/${m.id}`)}
          className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-ink/[0.02]"
        >
          <img
            src={m.otherUser?.photos[0]}
            alt={m.otherUser?.fullName}
            className="h-14 w-14 flex-shrink-0 rounded-full object-cover"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate font-bold">{m.otherUser?.fullName ?? 'Someone'}</p>
              {m.lastMessage && <span className="flex-shrink-0 text-xs text-ink/40">{timeAgo(m.lastMessage.createdAt)}</span>}
            </div>
            <p className="truncate text-sm text-ink/50">
              {m.lastMessage ? m.lastMessage.content : 'Say hello 👋'}
            </p>
          </div>
          {!!m.unreadCount && (
            <span className="flex h-5 min-w-5 flex-shrink-0 items-center justify-center rounded-full bg-coral-500 px-1.5 text-[11px] font-bold text-white">
              {m.unreadCount}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
