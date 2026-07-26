import { useEffect, useState } from 'react';
import { LocateFixed, SlidersHorizontal } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useGeolocation } from '../hooks/useGeolocation';
import { useProfiles } from '../hooks/useProfiles';
import { backend } from '../lib/backend';
import { ProfileWithDistance } from '../types';
import DistanceSlider from '../components/discovery/DistanceSlider';
import SwipeDeck from '../components/discovery/SwipeDeck';
import DiscoveryGrid from '../components/discovery/DiscoveryGrid';
import MatchModal from '../components/matches/MatchModal';

export default function DiscoverPage() {
  const { profile, setProfile } = useAuth();
  const { requestLocation, loading: locating, error: geoError } = useGeolocation();
  const [radiusMiles, setRadiusMiles] = useState(25);
  const [showFilters, setShowFilters] = useState(false);
  const [pendingMatch, setPendingMatch] = useState<{ matchId: string; other: ProfileWithDistance } | null>(null);

  const { profiles, loading, error, refresh, removeProfile } = useProfiles(profile, radiusMiles);

  // Request device location on load if we don't have one saved yet.
  useEffect(() => {
    if (profile && profile.lat === null) {
      requestLocation().then((loc) => {
        if (loc) {
          backend.updateLocation(profile.id, loc.lat, loc.lng);
          setProfile({ ...profile, lat: loc.lat, lng: loc.lng });
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  async function handleSwipe(target: ProfileWithDistance, direction: 'like' | 'pass') {
    if (!profile) return;
    removeProfile(target.id);
    const matchId = await backend.recordSwipe(profile.id, target.id, direction);
    if (matchId) setPendingMatch({ matchId, other: target });
  }

  if (!profile) return null;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:pb-10 lg:pt-10">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Discover</h1>
          <p className="text-sm text-ink/50">
            {profile.lat !== null ? `Within ${radiusMiles} miles of you` : 'Enable location to see people nearby'}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={async () => {
              const loc = await requestLocation();
              if (loc) {
                await backend.updateLocation(profile.id, loc.lat, loc.lng);
                setProfile({ ...profile, lat: loc.lat, lng: loc.lng });
              }
            }}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-card"
            aria-label="Refresh location"
          >
            <LocateFixed size={18} className={locating ? 'animate-pulse text-violet-500' : 'text-ink/60'} />
          </button>
          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-card"
            aria-label="Filters"
          >
            <SlidersHorizontal size={18} className="text-ink/60" />
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="card mb-5 p-4 animate-slide-up">
          <DistanceSlider value={radiusMiles} onChange={setRadiusMiles} />
        </div>
      )}

      {geoError && (
        <div className="mb-5 rounded-2xl bg-coral-50 p-4 text-sm font-medium text-coral-700">{geoError}</div>
      )}
      {error && <div className="mb-5 rounded-2xl bg-coral-50 p-4 text-sm font-medium text-coral-700">{error}</div>}

      {loading ? (
        <div className="flex h-96 items-center justify-center text-ink/40">Finding people nearby…</div>
      ) : (
        <>
          <div className="h-[calc(100vh-260px)] max-h-[640px] lg:hidden">
            <SwipeDeck profiles={profiles} onSwipe={handleSwipe} onBlocked={removeProfile} />
          </div>
          <div className="hidden lg:block">
            <DiscoveryGrid profiles={profiles} onSwipe={handleSwipe} onBlocked={removeProfile} />
          </div>
        </>
      )}

      {profiles.length > 0 && (
        <button
          type="button"
          onClick={refresh}
          className="mt-6 hidden text-sm font-semibold text-violet-600 lg:block"
        >
          Refresh results
        </button>
      )}

      {pendingMatch && (
        <MatchModal
          you={profile}
          match={pendingMatch.other}
          matchId={pendingMatch.matchId}
          onClose={() => setPendingMatch(null)}
        />
      )}
    </div>
  );
}
