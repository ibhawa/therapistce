interface Props {
  label: string;
  selected: boolean;
  onClick: () => void;
}

export default function Chip({ label, selected, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl border-2 px-5 py-4 text-left font-semibold transition-all active:scale-[0.98] ${
        selected
          ? 'border-violet-500 bg-violet-50 text-violet-700'
          : 'border-ink/10 bg-white text-ink/80 hover:border-ink/20'
      }`}
    >
      {label}
    </button>
  );
}
