import { useState } from 'react';
import { Preference } from '../../../types';
import Chip from '../../ui/Chip';

interface Props {
  initialValue: Preference | null;
  onNext: (preference: Preference) => void;
  onBack: () => void;
}

const OPTIONS: { value: Preference; label: string }[] = [
  { value: 'men', label: 'Men' },
  { value: 'women', label: 'Women' },
  { value: 'everyone', label: 'Everyone' },
];

export default function PreferenceStep({ initialValue, onNext, onBack }: Props) {
  const [preference, setPreference] = useState<Preference | null>(initialValue);

  return (
    <div className="animate-fade-in">
      <button type="button" onClick={onBack} className="mb-4 text-sm font-semibold text-ink/50">
        ← Back
      </button>
      <h1 className="text-3xl font-extrabold tracking-tight">Show me…</h1>
      <p className="mt-2 text-ink/60">Who would you like to meet on Spark?</p>

      <div className="mt-6 space-y-3">
        {OPTIONS.map((opt) => (
          <Chip
            key={opt.value}
            label={opt.label}
            selected={preference === opt.value}
            onClick={() => setPreference(opt.value)}
          />
        ))}
      </div>

      <button
        type="button"
        disabled={!preference}
        onClick={() => preference && onNext(preference)}
        className="btn-primary mt-6 w-full py-3.5 text-base"
      >
        Continue
      </button>
    </div>
  );
}
