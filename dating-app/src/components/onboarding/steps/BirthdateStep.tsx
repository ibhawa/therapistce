import { useState } from 'react';

interface Props {
  initialValue: string;
  onNext: (birthdate: string) => void;
  onBack: () => void;
}

function calculateAge(birthdate: string): number {
  const dob = new Date(birthdate);
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) age--;
  return age;
}

export default function BirthdateStep({ initialValue, onNext, onBack }: Props) {
  const [birthdate, setBirthdate] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);

  const maxDate = new Date().toISOString().split('T')[0];

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!birthdate) {
      setError('Enter your birthdate.');
      return;
    }
    if (Number.isNaN(new Date(birthdate).getTime())) {
      setError('Enter a valid date.');
      return;
    }
    const age = calculateAge(birthdate);
    if (age < 18) {
      setError('You must be 18 or older to use Spark.');
      return;
    }
    onNext(birthdate);
  }

  return (
    <form onSubmit={handleSubmit} className="animate-fade-in">
      <button type="button" onClick={onBack} className="mb-4 text-sm font-semibold text-ink/50">
        ← Back
      </button>
      <h1 className="text-3xl font-extrabold tracking-tight">When's your birthday?</h1>
      <p className="mt-2 text-ink/60">You must be 18 or older. This won't be shown on your profile.</p>

      <input
        type="date"
        autoFocus
        max={maxDate}
        className="input-field mt-6"
        value={birthdate}
        onChange={(e) => setBirthdate(e.target.value)}
      />
      {error && <p className="mt-2 text-sm font-medium text-coral-600">{error}</p>}

      <button type="submit" className="btn-primary mt-6 w-full py-3.5 text-base">
        Continue
      </button>
    </form>
  );
}
