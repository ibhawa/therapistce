import { useCallback, useEffect, useState } from 'react';
import { backend } from '../lib/backend';
import { Match } from '../types';

export function useMatches(userId: string | undefined) {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const results = await backend.listMatches(userId);
      setMatches(results);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { matches, loading, refresh };
}
