import { useState } from 'react';

interface Props {
  initialValue: string;
  onNext: (name: string) => void;
}

export default function NameStep({ initialValue, onNext }: Props) {
  const [name, setName] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('Enter your full name.');
      return;
    }
    onNext(trimmed);
  }

  return (
    <form onSubmit={handleSubmit} className="animate-fade-in">
      <h1 className="text-3xl font-extrabold tracking-tight">What's your name?</h1>
      <p className="mt-2 text-ink/60">This is how you'll appear to other people.</p>

      <input
        autoFocus
        className="input-field mt-6"
        placeholder="Full name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      {error && <p className="mt-2 text-sm font-medium text-coral-600">{error}</p>}

      <button type="submit" className="btn-primary mt-6 w-full py-3.5 text-base">
        Continue
      </button>
    </form>
  );
}
