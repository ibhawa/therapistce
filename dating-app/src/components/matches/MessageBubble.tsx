import { Message } from '../../types';

interface Props {
  message: Message;
  isOwn: boolean;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export default function MessageBubble({ message, isOwn }: Props) {
  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[75%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <div
          className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
            isOwn
              ? 'rounded-br-md bg-gradient-to-br from-violet-500 to-coral-500 text-white'
              : 'rounded-bl-md bg-white text-ink shadow-sm'
          }`}
        >
          {message.content}
        </div>
        <span className="px-1 text-[11px] text-ink/40">
          {formatTime(message.createdAt)}
          {isOwn && (message.readAt ? ' · Read' : ' · Sent')}
        </span>
      </div>
    </div>
  );
}
