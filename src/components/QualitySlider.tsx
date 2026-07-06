"use client";

interface QualitySliderProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export function QualitySlider({ value, onChange, disabled }: QualitySliderProps) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <label className="text-sm font-medium text-zinc-700">Quality</label>
        <span className="text-sm text-zinc-500 tabular-nums">{value}%</span>
      </div>
      <input
        type="range"
        min={10}
        max={100}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        disabled={disabled}
        className="w-full h-2 rounded-full bg-zinc-200 appearance-none cursor-pointer accent-violet-500 disabled:opacity-50"
      />
      <div className="flex justify-between mt-1 text-xs text-zinc-400">
        <span>Smaller file</span>
        <span>Better quality</span>
      </div>
    </div>
  );
}
