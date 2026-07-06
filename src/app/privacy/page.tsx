import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="mx-auto max-w-3xl px-4 py-16">
        <Link href="/" className="text-sm text-violet-500 hover:text-violet-600">← Back</Link>
        <h1 className="mt-6 text-3xl font-bold text-zinc-900">Privacy Policy</h1>
        <div className="mt-8 space-y-6 text-sm text-zinc-600 leading-relaxed">
          <section>
            <h2 className="text-lg font-semibold text-zinc-800 mb-2">Your Files Stay On Your Device</h2>
            <p>
              VidSnap processes all video files entirely in your browser using WebAssembly (FFmpeg.wasm).
              Your videos are <strong>never uploaded</strong> to any server. They never leave your device.
              We have no access to your files, and we couldn&apos;t see them even if we wanted to.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-zinc-800 mb-2">Analytics</h2>
            <p>
              We use Google Analytics to understand how visitors use the site (e.g., which tools are
              most popular). Analytics does not track individual file contents or personally identifiable
              information. You can block analytics with any ad blocker.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-zinc-800 mb-2">Cookies</h2>
            <p>
              We do not use cookies for tracking. The only data stored locally is your usage count
              and license key (if purchased), which never leave your browser.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-zinc-800 mb-2">Contact</h2>
            <p>
              Questions? Open an issue at{" "}
              <a href="https://github.com/zgy518/vidsnap" className="text-violet-500 hover:underline">
                github.com/zgy518/vidsnap
              </a>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
