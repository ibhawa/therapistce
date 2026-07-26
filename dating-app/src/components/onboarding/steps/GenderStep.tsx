import { useState } from 'react';
import { Gender } from '../../../types';
import Chip from '../../ui/Chip';

interface Props {
  initialValue: Gender | null;
  onNext: (gender: Gender) => void;
  onBack: () => void;
}

const OPTIONS: { value: Gender; label: string }[] = [
  { value: 'man', label: 'Man' },
  { value: 'woman', label: 'Woman' },
  { value: 'nonbinary', label: 'Non-binary' },
  { value: 'other', label: 'Other' },
];

export default function GenderStep({ initialValue, onNext, onBack }: Props) {
  const [gender, setGender] = useState<Gender | null>(initialValue);

  return (
    <div className="animate-fade-in">
      <button type="button" onClick={onBack} className="mb-4 text-sm font-semibold text-ink/50">
        ← Back
      </button>
      <h1 className="text-3xl font-extrabold tracking-tight">I am a…</h1>
      <p className="mt-2 text-ink/60">Choose the option that best describes you.</p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        {OPTIONS.map((opt) => (
          <Chip key={opt.value} label={opt.label} selected={gender === opt.value} onClick={() => setGender(opt.value)} />
        ))}
      </div>

      <button
        type="button"
        disabled={!gender}
        onClick={() => gender && onNext(gender)}
        className="btn-primary mt-6 w-full py-3.5 text-base"
      >
        Continue
      </button>
    </div>
  );
}
