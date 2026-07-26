import { useOutletContext } from 'react-router-dom';
import { Crown, LogOut, MapPin } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { ageFromBirthdate } from '../lib/age';

interface OutletCtx {
  openPaywall: () => void;
}

export default function ProfilePage() {
  const { profile, signOut } = useAuth();
  const { openPaywall } = useOutletContext<OutletCtx>();

  if (!profile) return null;

  return (
    <div className="mx-auto max-w-lg px-4 pb-28 pt-6 sm:px-6 lg:pb-10 lg:pt-10">
      <h1 className="mb-5 text-2xl font-extrabold tracking-tight">Your profile</h1>

      <div className="overflow-hidden rounded-xl3 bg-white shadow-card">
        <div className="grid grid-cols-2 gap-0.5 bg-ink/5">
          {profile.photos.map((photo, i) => (
            <img key={i} src={photo} alt={`Photo ${i + 1}`} className="aspect-square w-full object-cover" />
          ))}
        </div>
        <div className="p-5">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold">
              {profile.fullName}, {ageFromBirthdate(profile.birthdate)}
            </h2>
            {profile.isPremium && (
              <span className="flex items-center gap-1 rounded-full bg-gradient-to-r from-violet-500 to-coral-500 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                <Crown size={11} /> Premium
              </span>
            )}
          </div>
          {profile.lat !== null && (
            <p className="mt-1 flex items-center gap-1 text-xs text-ink/40">
              <MapPin size={12} /> Location shared
            </p>
          )}
          <p className="mt-3 text-sm text-ink/70">{profile.bio || 'No bio yet.'}</p>
        </div>
      </div>

      {!profile.isPremium && (
        <button
          type="button"
          onClick={openPaywall}
          className="btn-primary mt-5 w-full py-3.5 text-base"
        >
          <Crown size={17} /> Upgrade to Premium
        </button>
      )}

      <button
        type="button"
        onClick={signOut}
        className="btn-outline mt-3 w-full py-3.5 text-base text-coral-600"
      >
        <LogOut size={17} /> Sign out
      </button>
    </div>
  );
}
