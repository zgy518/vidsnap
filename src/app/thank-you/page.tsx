import Link from "next/link";

export default function ThankYouPage() {
  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
      <div className="text-center px-4">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-500">
          <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
        </div>
        <h1 className="mt-6 text-3xl font-bold text-zinc-900">Thank You!</h1>
        <p className="mt-3 text-zinc-500 max-w-md mx-auto">
          Your purchase is complete. Your license key has been sent to your email.
          Enter it in the app to unlock unlimited processing.
        </p>
        <Link
          href="/"
          className="mt-8 inline-block rounded-xl bg-violet-500 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-600 transition-colors"
        >
          Back to VidSnap
        </Link>
      </div>
    </div>
  );
}
