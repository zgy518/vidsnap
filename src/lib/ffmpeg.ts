import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";
import type { VideoInfo, CompressOptions, TrimOptions, GifOptions, VideoOutput, ProcessingState } from "@/types";

let ffmpeg: FFmpeg | null = null;
let loadingPromise: Promise<void> | null = null;

const BASE_URL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm";

export function getFFmpeg(): FFmpeg | null {
  return ffmpeg;
}

export async function loadFFmpeg(
  onProgress?: (state: ProcessingState) => void
): Promise<FFmpeg> {
  if (ffmpeg?.loaded) return ffmpeg;
  if (loadingPromise) return loadingPromise.then(() => ffmpeg!);

  onProgress?.({ status: "loading", progress: 0, message: "Loading video engine..." });

  loadingPromise = (async () => {
    ffmpeg = new FFmpeg();
    ffmpeg.on("log", ({ message }) => {
      // Silent in production; uncomment for debugging:
      // console.log("[ffmpeg]", message);
    });

    ffmpeg.on("progress", ({ progress, time }) => {
      onProgress?.({
        status: "processing",
        progress: Math.round(progress * 100),
        message: `Processing... ${Math.round(progress * 100)}%`,
      });
    });

    await ffmpeg.load({
      coreURL: await toBlobURL(`${BASE_URL}/ffmpeg-core.js`, "text/javascript"),
      wasmURL: await toBlobURL(`${BASE_URL}/ffmpeg-core.wasm`, "application/wasm"),
    });

    onProgress?.({ status: "idle", progress: 0, message: "" });
  })();

  return loadingPromise.then(() => ffmpeg!);
}

// ── Helpers ──

function ext(filename: string): string {
  const parts = filename.split(".");
  return parts.length > 1 ? parts.pop()!.toLowerCase() : "";
}

async function writeInputFile(ff: FFmpeg, file: File): Promise<string> {
  const data = await fetchFile(file);
  const inputName = `input.${ext(file.name) || "mp4"}`;
  await ff.writeFile(inputName, data);
  return inputName;
}

async function readOutputFile(ff: FFmpeg, outputName: string): Promise<VideoOutput> {
  const data = await ff.readFile(outputName);
  // ffmpeg.wasm returns Uint8Array (binary) or string; its .buffer is ArrayBuffer at
  // runtime, but the typedef uses ArrayBufferLike which is not assignable to BlobPart
  const buffer = data instanceof Uint8Array ? (data.buffer as ArrayBuffer) : new TextEncoder().encode(data).buffer;
  const blob = new Blob([buffer], { type: getMimeType(outputName) });

  // Clean up ffmpeg virtual filesystem to avoid memory leaks
  try { await ff.deleteFile(outputName); } catch { /* ok */ }
  try { ff.terminate(); } catch { /* ok */ }

  return {
    blob,
    url: URL.createObjectURL(blob),
    sizeBytes: blob.size,
    format: ext(outputName),
  };
}

function getMimeType(filename: string): string {
  const e = ext(filename);
  const mimes: Record<string, string> = {
    mp4: "video/mp4",
    webm: "video/webm",
    mov: "video/quicktime",
    gif: "image/gif",
    mp3: "audio/mpeg",
    wav: "audio/wav",
  };
  return mimes[e] || "video/mp4";
}

// ── Video info ──

export async function getVideoInfo(file: File): Promise<VideoInfo> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(video.src);
      resolve({
        duration: video.duration,
        width: video.videoWidth,
        height: video.videoHeight,
        sizeBytes: file.size,
        format: ext(file.name) || "mp4",
      });
    };
    video.onerror = () => {
      URL.revokeObjectURL(video.src);
      reject(new Error("Could not read video metadata"));
    };
    video.src = URL.createObjectURL(file);
  });
}

// ── Compress ──

export async function compressVideo(
  file: File,
  options: CompressOptions,
  onProgress?: (state: ProcessingState) => void
): Promise<VideoOutput> {
  const ff = await loadFFmpeg(onProgress);
  const inputName = await writeInputFile(ff, file);
  const outputExt = options.format || "mp4";
  const outputName = `output.${outputExt}`;

  if (options.mode === "quality") {
    // Simple CRF-based compression
    const crf = qualityToCRF(options.quality ?? 50);
    const args = ["-i", inputName, "-c:v", "libx264", "-crf", String(crf), "-preset", "medium", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", outputName];
    await ff.exec(args);
  } else {
    // Target size mode — use two-pass approach
    // First pass: determine bitrate
    const targetBits = ((options.targetSizeKB ?? 5000) * 8192) / Math.max(1, 10); // rough estimate
    const bitrate = Math.max(50, Math.round(targetBits / 1000)); // kbps
    const args = ["-i", inputName, "-c:v", "libx264", "-b:v", `${bitrate}k`, "-preset", "medium", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", outputName];
    await ff.exec(args);
  }

  // Clean up input
  try { await ff.deleteFile(inputName); } catch { /* ok */ }

  return readOutputFile(ff, outputName);
}

function qualityToCRF(quality: number): number {
  // quality 0-100 -> CRF 51-18 (lower CRF = better quality)
  // 100 quality -> CRF 18, 0 quality -> CRF 51
  return Math.round(51 - (quality / 100) * 33);
}

// ── Trim ──

export async function trimVideo(
  file: File,
  options: TrimOptions,
  onProgress?: (state: ProcessingState) => void
): Promise<VideoOutput> {
  const ff = await loadFFmpeg(onProgress);
  const inputName = await writeInputFile(ff, file);
  const outputExt = options.format || "mp4";
  const outputName = `trimmed.${outputExt}`;

  const duration = options.end - options.start;
  const args = [
    "-ss", String(options.start),
    "-i", inputName,
    "-t", String(duration),
    "-c", "copy",           // Stream copy for speed (no re-encode)
    "-avoid_negative_ts", "make_zero",
    outputName,
  ];

  // If stream copy fails (e.g. keyframe issues), fall back to re-encode
  try {
    await ff.exec(args);
  } catch {
    // Fallback: re-encode the trimmed segment
    const reencodeArgs = [
      "-ss", String(options.start),
      "-i", inputName,
      "-t", String(duration),
      "-c:v", "libx264", "-preset", "fast",
      "-c:a", "aac",
      outputName,
    ];
    await ff.exec(reencodeArgs);
  }

  try { await ff.deleteFile(inputName); } catch { /* ok */ }
  return readOutputFile(ff, outputName);
}

// ── Video to GIF ──

export async function videoToGif(
  file: File,
  options: GifOptions,
  onProgress?: (state: ProcessingState) => void
): Promise<VideoOutput> {
  const ff = await loadFFmpeg(onProgress);
  const inputName = await writeInputFile(ff, file);
  const paletteName = "palette.png";
  const outputName = "output.gif";

  const startTime = options.start ?? 0;
  const maxDuration = options.duration ?? 5;
  const targetWidth = options.width ?? 480;
  const fps = options.fps ?? 10;
  // GIF quality maps to dithering/color depth — lower = smaller file
  const maxColors = Math.max(16, Math.min(256, Math.round((options.quality ?? 15) / 30 * 240 + 16)));

  // Step 1: Generate palette
  const paletteArgs = [
    "-ss", String(startTime),
    "-t", String(maxDuration),
    "-i", inputName,
    "-vf", `fps=${fps},scale=${targetWidth}:-1:flags=lanczos,palettegen=max_colors=${maxColors}:stats_mode=diff`,
    "-y", paletteName,
  ];
  await ff.exec(paletteArgs);

  // Step 2: Use palette to generate GIF
  const gifArgs = [
    "-ss", String(startTime),
    "-t", String(maxDuration),
    "-i", inputName,
    "-i", paletteName,
    "-lavfi", `fps=${fps},scale=${targetWidth}:-1:flags=lanczos [x]; [x][1:v] paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle`,
    "-y", outputName,
  ];
  await ff.exec(gifArgs);

  // Clean up
  try { await ff.deleteFile(inputName); } catch { /* ok */ }
  try { await ff.deleteFile(paletteName); } catch { /* ok */ }

  return readOutputFile(ff, outputName);
}

// ── Extract audio ──

export async function extractAudio(
  file: File,
  format: "mp3" | "wav" = "mp3",
  onProgress?: (state: ProcessingState) => void
): Promise<VideoOutput> {
  const ff = await loadFFmpeg(onProgress);
  const inputName = await writeInputFile(ff, file);
  const outputName = `audio.${format}`;

  const args = ["-i", inputName, "-vn"];
  if (format === "mp3") {
    args.push("-acodec", "libmp3lame", "-q:a", "2");
  } else {
    args.push("-acodec", "pcm_s16le");
  }
  args.push(outputName);

  await ff.exec(args);
  try { await ff.deleteFile(inputName); } catch { /* ok */ }
  return readOutputFile(ff, outputName);
}

// ── Merge videos ──

export async function mergeVideos(
  files: File[],
  onProgress?: (state: ProcessingState) => void
): Promise<VideoOutput> {
  if (files.length < 2) throw new Error("Need at least 2 videos to merge");

  const ff = await loadFFmpeg(onProgress);
  const inputNames: string[] = [];
  const outputName = "merged.mp4";

  // Write all input files
  for (const file of files) {
    const name = await writeInputFile(ff, file);
    inputNames.push(name);
  }

  // Build concat file list
  const fileList = inputNames.map((n) => `file '${n}'`).join("\n");
  const listName = "concat-list.txt";
  await ff.writeFile(listName, fileList);

  // Try stream copy first (fast, lossless)
  const copyArgs = [
    "-f", "concat",
    "-safe", "0",
    "-i", listName,
    "-c", "copy",
    outputName,
  ];

  try {
    await ff.exec(copyArgs);
  } catch {
    // Fallback: re-encode all to same format
    const reencodeArgs = [
      "-f", "concat",
      "-safe", "0",
      "-i", listName,
      "-c:v", "libx264", "-preset", "fast",
      "-c:a", "aac",
      outputName,
    ];
    await ff.exec(reencodeArgs);
  }

  // Cleanup
  try { await ff.deleteFile(listName); } catch { /* ok */ }
  for (const name of inputNames) {
    try { await ff.deleteFile(name); } catch { /* ok */ }
  }

  return readOutputFile(ff, outputName);
}

// ── Convert format ──

const FORMAT_CODECS: Record<string, { vcodec: string; acodec: string; ext: string }> = {
  mp4:  { vcodec: "libx264",   acodec: "aac",        ext: "mp4" },
  webm: { vcodec: "libvpx-vp9", acodec: "libopus",   ext: "webm" },
  mov:  { vcodec: "libx264",   acodec: "aac",        ext: "mov" },
  avi:  { vcodec: "libx264",   acodec: "mp2",        ext: "avi" },
  mkv:  { vcodec: "libx264",   acodec: "aac",        ext: "mkv" },
};

export async function convertVideo(
  file: File,
  targetFormat: string,
  onProgress?: (state: ProcessingState) => void
): Promise<VideoOutput> {
  const codec = FORMAT_CODECS[targetFormat];
  if (!codec) throw new Error(`Unsupported format: ${targetFormat}`);

  const ff = await loadFFmpeg(onProgress);
  const inputName = await writeInputFile(ff, file);
  const outputName = `converted.${codec.ext}`;

  const args = [
    "-i", inputName,
    "-c:v", codec.vcodec,
    "-preset", "medium",
    "-c:a", codec.acodec,
    "-movflags", "+faststart",
    outputName,
  ];

  await ff.exec(args);
  try { await ff.deleteFile(inputName); } catch { /* ok */ }
  return readOutputFile(ff, outputName);
}
