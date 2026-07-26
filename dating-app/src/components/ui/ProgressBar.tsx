interface Props {
  step: number;
  total: number;
}

export default function ProgressBar({ step, total }: Props) {
  const pct = Math.round((step / total) * 100);
  return (
    <div className="h-1.5 w-full rounded-full bg-ink/10 overflow-hidden">
      <div
        className="h-full rounded-full bg-gradient-to-r from-coral-500 to-violet-500 transition-all duration-300"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
