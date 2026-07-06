"use client";

interface DownloadButtonProps {
  output: { blob: Blob; url: string };
  filename: string;
  label?: string;
}

export function DownloadButton({ output, filename, label }: DownloadButtonProps) {
  function handleDownload() {
    const a = document.createElement("a");
    a.href = output.url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  return (
    <button
      onClick={handleDownload}
      className="inline-flex items-center gap-2 rounded-xl bg-violet-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-600 transition-all duration-200 active:scale-[0.98]"
    >
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
      </svg>
      {label || "Download"}
    </button>
  );
}
