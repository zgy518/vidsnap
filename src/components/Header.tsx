"use client";

import Link from "next/link";

interface HeaderProps {
  onUpgradeClick?: () => void;
}

export function Header({ onUpgradeClick }: HeaderProps) {
  return (
    <header className="w-full border-b border-zinc-200 bg-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-zinc-900">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500 text-xs font-bold text-white">
            V
          </span>
          VidSnap
        </Link>
        <nav className="flex items-center gap-4 text-sm text-zinc-600">
          <Link href="/privacy" className="hover:text-zinc-900 transition-colors">
            Privacy
          </Link>
          {onUpgradeClick && (
            <button
              onClick={onUpgradeClick}
              className="rounded-lg bg-violet-500 px-3 py-1.5 text-white hover:bg-violet-600 transition-colors text-sm font-medium"
            >
              Upgrade
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
