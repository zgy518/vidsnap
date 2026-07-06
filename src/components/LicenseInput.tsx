"use client";

import { useState } from "react";
import { validateLicenseKey } from "@/lib/license";

interface LicenseInputProps {
  onActivated: () => void;
  onCancel: () => void;
}

export function LicenseInput({ onActivated, onCancel }: LicenseInputProps) {
  const [key, setKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function handleSubmit() {
    setError(null);
    const result = validateLicenseKey(key);
    if (!result.valid) {
      setError(result.error || "Invalid key.");
      return;
    }
    setSubmitting(true);
    // Small delay so user sees success feedback
    setTimeout(() => onActivated(), 300);
  }

  return (
    <div className="w-full max-w-md mx-auto rounded-2xl border border-zinc-200 bg-white p-6 text-center">
      <h3 className="text-lg font-semibold text-zinc-900">Activate License</h3>
      <p className="mt-1 text-sm text-zinc-500">
        Enter your VidSnap license key. Universal keys (ZGY-*) also work here.
      </p>

      <div className="mt-4 flex gap-2">
        <input
          type="text"
          value={key}
          onChange={(e) => { setKey(e.target.value.toUpperCase()); setError(null); }}
          placeholder="VID-XXXX-XXXX-XXXX"
          className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm font-mono tracking-wide focus:border-violet-400 focus:outline-none focus:ring-1 focus:ring-violet-400"
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
        />
        <button
          onClick={handleSubmit}
          disabled={submitting || !key.trim()}
          className="rounded-lg bg-violet-500 px-4 py-2 text-sm font-medium text-white hover:bg-violet-600 transition-colors disabled:opacity-50"
        >
          {submitting ? "✓" : "Activate"}
        </button>
      </div>

      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}

      <button
        onClick={onCancel}
        className="mt-3 text-sm text-zinc-400 hover:text-zinc-600 transition-colors"
      >
        Cancel
      </button>
    </div>
  );
}
