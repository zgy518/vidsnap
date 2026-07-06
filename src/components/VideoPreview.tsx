"use client";

interface VideoPreviewProps {
  url: string;
  info?: { duration: number; width: number; height: number };
}

export function VideoPreview({ url, info }: VideoPreviewProps) {
  return (
    <div className="w-full">
      <div className="overflow-hidden rounded-xl bg-black">
        <video
          src={url}
          controls
          className="w-full max-h-96 object-contain"
          preload="metadata"
        />
      </div>
      {info && (
        <div className="mt-3 flex flex-wrap gap-3 text-xs text-zinc-500">
          <span>{formatDuration(info.duration)}</span>
          <span>{info.width}x{info.height}</span>
          {info.width && info.height > 0 && (
            <span>{info.width < info.height ? "Portrait" : "Landscape"}</span>
          )}
        </div>
      )}
    </div>
  );
}

function formatDuration(seconds: number): string {
  if (!isFinite(seconds)) return "--:--";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

interface OutputPreviewProps {
  output: { url: string; sizeBytes: number; format: string };
  label?: string;
}

export function OutputPreview({ output, label }: OutputPreviewProps) {
  const isGif = output.format === "gif";

  return (
    <div className="w-full">
      {label && <p className="mb-2 text-sm font-medium text-zinc-600">{label}</p>}
      <div className={`overflow-hidden rounded-xl ${isGif ? "bg-zinc-100" : "bg-black"}`}>
        {isGif ? (
          <img
            src={output.url}
            alt="Output GIF"
            className="w-full max-h-96 object-contain"
          />
        ) : (
          <video
            src={output.url}
            controls
            className="w-full max-h-96 object-contain"
            preload="metadata"
          />
        )}
      </div>
      <p className="mt-2 text-xs text-zinc-400">
        {formatBytes(output.sizeBytes)} • {output.format.toUpperCase()}
      </p>
    </div>
  );
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
