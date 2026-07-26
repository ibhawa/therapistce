import { useState } from 'react';
import { ProfileWithDistance } from '../../types';
import { ageFromBirthdate } from '../../lib/age';
import { formatDistance } from '../../lib/distance';
import BlockReportButton from '../profile/BlockReportButton';

interface Props {
  profile: ProfileWithDistance;
  onBlocked?: () => void;
  /** False for cards stacked behind the top swipe card — they're visually
   *  covered, so their tap zones and Block button must not be clickable
   *  or reachable by keyboard/screen-reader navigation. */
  interactive?: boolean;
}

export default function ProfileMedia({ profile, onBlocked, interactive = true }: Props) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const photos = profile.photos.length ? profile.photos : [''];

  return (
    <div className="relative h-full w-full select-none overflow-hidden rounded-xl3 bg-ink/5">
      <img
        src={photos[photoIndex]}
        alt={profile.fullName}
        draggable={false}
        className="h-full w-full object-cover"
      />

      {/* tap zones to page through photos */}
      <div className={`absolute inset-0 flex ${interactive ? '' : 'pointer-events-none'}`}>
        <button
          type="button"
          aria-label="Previous photo"
          tabIndex={interactive ? 0 : -1}
          className="h-full w-1/2"
          onClick={() => setPhotoIndex((i) => (i > 0 ? i - 1 : i))}
        />
        <button
          type="button"
          aria-label="Next photo"
          tabIndex={interactive ? 0 : -1}
          className="h-full w-1/2"
          onClick={() => setPhotoIndex((i) => (i < photos.length - 1 ? i + 1 : i))}
        />
      </div>

      <div className="absolute left-3 right-3 top-3 flex gap-1.5">
        {photos.map((_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${i === photoIndex ? 'bg-white' : 'bg-white/35'}`}
          />
        ))}
      </div>

      {profile.isPremium && (
        <div className="absolute right-3 top-8 rounded-full bg-gradient-to-r from-violet-500 to-coral-500 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
          Premium
        </div>
      )}

      {interactive && (
        <div className="absolute right-3 top-8">
          <BlockReportButton targetUserId={profile.id} targetName={profile.fullName} onBlocked={onBlocked} />
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-4 pt-16 text-white">
        <div className="flex items-baseline gap-2">
          <h3 className="text-2xl font-extrabold">{profile.fullName}</h3>
          <span className="text-xl font-medium text-white/90">{ageFromBirthdate(profile.birthdate)}</span>
        </div>
        <p className="mt-0.5 text-sm text-white/80">{formatDistance(profile.distanceMiles)}</p>
        {profile.bio && <p className="mt-2 line-clamp-2 text-sm text-white/90">{profile.bio}</p>}
      </div>
    </div>
  );
}
