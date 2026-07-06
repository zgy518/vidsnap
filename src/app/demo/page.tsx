import Link from "next/link";

export default function DemoPage() {
  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-3xl font-bold text-zinc-900">Demo — Coming Soon</h1>
        <p className="mt-3 text-zinc-500">
          A live demo of VidSnap with sample video files. Check back soon!
        </p>
        <Link href="/" className="mt-8 inline-block text-sm text-violet-500 hover:text-violet-600">← Back</Link>
      </div>
    </div>
  );
}
