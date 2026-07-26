import { useCallback, useEffect, useState } from 'react';
import { backend } from '../lib/backend';
import { Message } from '../types';

export function useChat(matchId: string | undefined, currentUserId: string | undefined) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!matchId) return;
    let cancelled = false;
    setLoading(true);
    backend.listMessages(matchId).then((msgs) => {
      if (!cancelled) setMessages(msgs);
      setLoading(false);
    });

    const unsubscribe = backend.subscribeMessages(matchId, (message) => {
      setMessages((prev) => (prev.some((m) => m.id === message.id) ? prev : [...prev, message]));
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [matchId]);

  const send = useCallback(
    async (content: string) => {
      if (!matchId || !currentUserId || !content.trim()) return;
      setSending(true);
      try {
        const message = await backend.sendMessage(matchId, currentUserId, content.trim());
        setMessages((prev) => (prev.some((m) => m.id === message.id) ? prev : [...prev, message]));
      } finally {
        setSending(false);
      }
    },
    [matchId, currentUserId]
  );

  return { messages, loading, sending, send };
}
