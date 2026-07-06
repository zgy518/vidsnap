"use client";

interface PaywallProps {
  onActivate: () => void;
  remaining: number;
  dailyLimit: number;
}

export function Paywall({ onActivate, remaining, dailyLimit }: PaywallProps) {
  return (
    <div className="w-full max-w-md mx-auto rounded-2xl border border-zinc-200 bg-white p-8 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-500">
        <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
        </svg>
      </div>

      <h3 className="mt-4 text-lg font-semibold text-zinc-900">Free Limit Reached</h3>
      <p className="mt-1 text-sm text-zinc-500">
        You&apos;ve used {dailyLimit}/{dailyLimit} free conversions today.
      </p>

      <div className="mt-6 rounded-xl bg-zinc-50 p-4 text-left">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-zinc-700">VidSnap Lifetime</span>
          <span className="text-lg font-bold text-violet-600">$14.99</span>
        </div>
        <ul className="mt-2 space-y-1 text-xs text-zinc-500">
          <li>• Unlimited video processing</li>
          <li>• Compress to exact target size</li>
          <li>• Files up to 500MB</li>
          <li>• Batch processing</li>
          <li>• Works with Chop, Squish &amp; Fold too (ZGY key)</li>
        </ul>
      </div>

      <a
        href="https://store.zgy.dev/vidsnap"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 block w-full rounded-xl bg-violet-500 py-3 text-sm font-semibold text-white hover:bg-violet-600 transition-colors"
      >
        Buy Lifetime — $14.99
      </a>

      <p className="mt-3 text-xs text-zinc-400">One-time payment. No subscription.</p>

      <div className="mt-4 pt-4 border-t border-zinc-100">
        <p className="text-xs text-zinc-400">Already have a key?</p>
        <button
          onClick={onActivate}
          className="mt-2 text-sm font-medium text-violet-500 hover:text-violet-600 transition-colors"
        >
          Enter License Key →
        </button>
      </div>
    </div>
  );
}
