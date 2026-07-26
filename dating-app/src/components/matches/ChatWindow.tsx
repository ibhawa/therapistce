import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import { Match } from '../../types';
import { useChat } from '../../hooks/useChat';
import MessageBubble from './MessageBubble';
import BlockReportButton from '../profile/BlockReportButton';

interface Props {
  match: Match;
  currentUserId: string;
  onBlocked: () => void;
}

export default function ChatWindow({ match, currentUserId, onBlocked }: Props) {
  const navigate = useNavigate();
  const { messages, loading, sending, send } = useChat(match.id, currentUserId);
  const [draft, setDraft] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim()) return;
    const text = draft;
    setDraft('');
    await send(text);
  }

  return (
    <div className="flex h-[100dvh] flex-col bg-cloud lg:h-[calc(100vh-3rem)] lg:rounded-xl3 lg:shadow-card">
      <header className="flex items-center gap-3 border-b border-ink/5 bg-white px-4 py-3 lg:rounded-t-xl3">
        <button type="button" onClick={() => navigate('/chats')} className="text-ink/60 lg:hidden" aria-label="Back">
          <ArrowLeft size={20} />
        </button>
        <img
          src={match.otherUser?.photos[0]}
          alt={match.otherUser?.fullName}
          className="h-10 w-10 rounded-full object-cover"
        />
        <div className="flex-1">
          <p className="font-bold leading-tight">{match.otherUser?.fullName ?? 'Someone'}</p>
          <p className="text-xs text-ink/40">Matched</p>
        </div>
        {match.otherUser && (
          <BlockReportButton
            targetUserId={match.otherUser.id}
            targetName={match.otherUser.fullName}
            onBlocked={onBlocked}
            variant="icon"
          />
        )}
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {loading ? (
          <p className="text-center text-sm text-ink/40">Loading messages…</p>
        ) : messages.length === 0 ? (
          <p className="mt-6 text-center text-sm text-ink/40">
            You matched with {match.otherUser?.fullName}. Say hello!
          </p>
        ) : (
          messages.map((m) => <MessageBubble key={m.id} message={m} isOwn={m.senderId === currentUserId} />)
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-ink/5 bg-white p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:rounded-b-xl3">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Type a message…"
          className="input-field flex-1 py-2.5"
        />
        <button
          type="submit"
          disabled={!draft.trim() || sending}
          className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-coral-500 text-white disabled:opacity-40"
          aria-label="Send"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
