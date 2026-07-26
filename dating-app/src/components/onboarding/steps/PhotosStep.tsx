import { useRef, useState } from 'react';
import { Camera, X } from 'lucide-react';
import { backend } from '../../../lib/backend';

interface Props {
  userId: string;
  initialPhotos: string[];
  submitting: boolean;
  error: string | null;
  onFinish: (photos: string[]) => void;
  onBack: () => void;
}

export default function PhotosStep({ userId, initialPhotos, submitting, error, onFinish, onBack }: Props) {
  const [photos, setPhotos] = useState<string[]>(
    initialPhotos.length === 4 ? initialPhotos : ['', '', '', '']
  );
  const [uploadingSlot, setUploadingSlot] = useState<number | null>(null);
  const inputRefs = [useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null)];

  async function handleFileSelected(slot: number, file: File | undefined) {
    if (!file) return;
    setUploadingSlot(slot);
    try {
      const url = await backend.uploadPhoto(userId, slot, file);
      setPhotos((prev) => {
        const next = [...prev];
        next[slot] = url;
        return next;
      });
    } finally {
      setUploadingSlot(null);
    }
  }

  function removePhoto(slot: number) {
    setPhotos((prev) => {
      const next = [...prev];
      next[slot] = '';
      return next;
    });
  }

  const filledCount = photos.filter(Boolean).length;

  return (
    <div className="animate-fade-in">
      <button type="button" onClick={onBack} className="mb-4 text-sm font-semibold text-ink/50">
        ← Back
      </button>
      <h1 className="text-3xl font-extrabold tracking-tight">Add 4 photos</h1>
      <p className="mt-2 text-ink/60">Profiles with 4 real photos get far more matches.</p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        {photos.map((photo, slot) => (
          <div key={slot} className="relative aspect-[4/5] overflow-hidden rounded-2xl border-2 border-dashed border-ink/15 bg-white">
            {photo ? (
              <>
                <img src={photo} alt={`Photo ${slot + 1}`} className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => removePhoto(slot)}
                  className="absolute right-2 top-2 rounded-full bg-black/50 p-1.5 text-white"
                  aria-label="Remove photo"
                >
                  <X size={14} />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => inputRefs[slot].current?.click()}
                disabled={uploadingSlot === slot}
                className="flex h-full w-full flex-col items-center justify-center gap-2 text-ink/40"
              >
                <Camera size={26} />
                <span className="text-xs font-semibold">
                  {uploadingSlot === slot ? 'Uploading…' : `Slot ${slot + 1}`}
                </span>
              </button>
            )}
            <input
              ref={inputRefs[slot]}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFileSelected(slot, e.target.files?.[0])}
            />
          </div>
        ))}
      </div>

      {error && <p className="mt-3 text-sm font-medium text-coral-600">{error}</p>}

      <button
        type="button"
        disabled={filledCount < 4 || submitting}
        onClick={() => onFinish(photos)}
        className="btn-primary mt-6 w-full py-3.5 text-base"
      >
        {submitting ? 'Setting up your profile…' : `Finish (${filledCount}/4 photos)`}
      </button>
    </div>
  );
}
