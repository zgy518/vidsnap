"use client";

import { useState } from "react";

interface TargetSizeInputProps {
  onApply: (targetKB: number) => void;
  disabled?: boolean;
  originalKB?: number;
}

export function TargetSizeInput({ onApply, disabled, originalKB }: TargetSizeInputProps) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleApply() {
    setError(null);
    const kb = Number(value);
    if (!value || isNaN(kb) || kb <= 0) {
      setError("Enter a valid size.");
      return;
    }
    if (originalKB && kb >= originalKB) {
      setError(`Must be smaller than original (${Math.round(originalKB)} KB).`);
      return;
    }
    if (kb < 10) {
      setError("Minimum 10 KB.");
      return;
    }
    onApply(kb);
  }

  const presets = originalKB
    ? [Math.round(originalKB * 0.7), Math.round(originalKB * 0.5), Math.round(originalKB * 0.3)]
    : [5000, 10000, 25000];

  return (
    <div className="w-full">
      <label className="block mb-2 text-sm font-medium text-zinc-700">
        Target file size (KB)
      </label>
      <div className="flex gap-2">
        <input
          type="number"
          value={value}
          onChange={(e) => { setValue(e.target.value); setError(null); }}
          placeholder={originalKB ? `Less than ${Math.round(originalKB)} KB` : "e.g. 5000"}
          disabled={disabled}
          className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-violet-400 focus:outline-none focus:ring-1 focus:ring-violet-400 disabled:opacity-50"
        />
        <button
          onClick={handleApply}
          disabled={disabled || !value}
          className="rounded-lg bg-violet-500 px-4 py-2 text-sm font-medium text-white hover:bg-violet-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Compress
        </button>
      </div>
      {originalKB && (
        <div className="mt-2 flex gap-1.5 flex-wrap">
          {presets.map((kb) => (
            <button
              key={kb}
              onClick={() => { setValue(String(kb)); setError(null); }}
              disabled={disabled}
              className="rounded-md border border-zinc-200 px-2 py-0.5 text-xs text-zinc-500 hover:border-violet-300 hover:text-violet-600 transition-colors disabled:opacity-50"
            >
              ~{kb} KB
            </button>
          ))}
        </div>
      )}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
