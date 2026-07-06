// ── Video metadata ──

export interface VideoInfo {
  duration: number; // seconds
  width: number;
  height: number;
  sizeBytes: number;
  format: string;
}

export interface VideoOutput {
  blob: Blob;
  url: string;
  sizeBytes: number;
  format: string;
}

// ── Compression options ──

export interface CompressOptions {
  mode: "quality" | "target-size";
  quality?: number; // 0-100, for "quality" mode
  targetSizeKB?: number; // for "target-size" mode
  format?: string; // output format: mp4, webm, mov
}

// ── Trim options ──

export interface TrimOptions {
  start: number; // seconds
  end: number; // seconds
  format?: string;
}

// ── GIF options ──

export interface GifOptions {
  start?: number; // seconds from start
  duration?: number; // max duration
  width?: number; // output width
  fps?: number; // frames per second
  quality?: number; // 1-30 (lower = smaller file)
}

// ── Processing state ──

export type ProcessingStatus = "idle" | "loading" | "processing" | "done" | "error";

export interface ProcessingState {
  status: ProcessingStatus;
  progress: number; // 0-100
  message: string;
}

// ── UI state ──

// ── Audio extraction options ──

export type AudioFormat = "mp3" | "wav";

// ── UI state ──

export type VideoFormat = "mp4" | "webm" | "mov" | "avi" | "mkv";

export type ToolTab = "compress" | "trim" | "gif" | "audio" | "merge" | "convert";
