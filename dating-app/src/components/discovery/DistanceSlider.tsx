interface Props {
  value: number;
  onChange: (value: number) => void;
}

export default function DistanceSlider({ value, onChange }: Props) {
  return (
    <div className="w-full">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold text-ink/70">Maximum distance</span>
        <span className="rounded-full bg-violet-50 px-3 py-1 text-sm font-bold text-violet-700">{value} mi</span>
      </div>
      <input
        type="range"
        min={5}
        max={50}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-ink/10 accent-coral-500"
      />
      <div className="mt-1 flex justify-between text-xs text-ink/40">
        <span>5 mi</span>
        <span>50 mi</span>
      </div>
    </div>
  );
}
