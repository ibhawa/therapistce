import { useCallback, useEffect, useState } from 'react';
import { backend } from '../lib/backend';
import { Profile, ProfileWithDistance } from '../types';

export function useProfiles(viewer: Profile | null, radiusMiles: number) {
  const [profiles, setProfiles] = useState<ProfileWithDistance[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!viewer || viewer.lat === null || viewer.lng === null) return;
    setLoading(true);
    setError(null);
    try {
      const results = await backend.getNearbyProfiles({
        lat: viewer.lat,
        lng: viewer.lng,
        radiusMiles,
        viewerId: viewer.id,
        preference: viewer.preference,
        viewerGender: viewer.gender,
      });
      setProfiles(results);
    } catch (err: any) {
      setError(err.message ?? 'Could not load nearby profiles.');
    } finally {
      setLoading(false);
    }
  }, [viewer, radiusMiles]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const removeProfile = useCallback((id: string) => {
    setProfiles((prev) => prev.filter((p) => p.id !== id));
  }, []);

  return { profiles, loading, error, refresh, removeProfile };
}
