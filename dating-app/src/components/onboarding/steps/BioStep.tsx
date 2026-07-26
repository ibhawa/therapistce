import { useState } from 'react';

const MAX_LEN = 150;

interface Props {
  initialValue: string;
  onNext: (bio: string) => void;
  onBack: () => void;
}

export default function BioStep({ initialValue, onNext, onBack }: Props) {
  const [bio, setBio] = useState(initialValue);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onNext(bio.trim());
  }

  const remaining = MAX_LEN - bio.length;

  return (
    <form onSubmit={handleSubmit} className="animate-fade-in">
      <button type="button" onClick={onBack} className="mb-4 text-sm font-semibold text-ink/50">
        ← Back
      </button>
      <h1 className="text-3xl font-extrabold tracking-tight">Write a short bio</h1>
      <p className="mt-2 text-ink/60">A good bio helps you get better matches.</p>

      <textarea
        autoFocus
        rows={4}
        maxLength={MAX_LEN}
        className="input-field mt-6 resize-none"
        placeholder="Tell people something interesting about you…"
        value={bio}
        onChange={(e) => setBio(e.target.value.slice(0, MAX_LEN))}
      />
      <p className={`mt-1 text-right text-xs font-medium ${remaining < 20 ? 'text-coral-500' : 'text-ink/40'}`}>
        {remaining} characters left
      </p>

      <button type="submit" className="btn-primary mt-4 w-full py-3.5 text-base">
        Continue
      </button>
    </form>
  );
}
