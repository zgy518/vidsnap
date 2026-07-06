"use client";

import { useState, useCallback, useRef } from "react";
import { Header } from "@/components/Header";
import { UploadZone } from "@/components/UploadZone";
import { VideoPreview, OutputPreview } from "@/components/VideoPreview";
import { QualitySlider } from "@/components/QualitySlider";
import { TargetSizeInput } from "@/components/TargetSizeInput";
import { LicenseInput } from "@/components/LicenseInput";
import { Paywall } from "@/components/Paywall";
import { DownloadButton } from "@/components/DownloadButton";
import { getVideoInfo } from "@/lib/ffmpeg";
import { compress } from "@/lib/compress";
import { trimVideo, videoToGif, extractAudio, mergeVideos, convertVideo } from "@/lib/ffmpeg";
import {
  getUsage,
  incrementUsage,
  getRemainingFree,
  hasValidLicense,
  DAILY_LIMIT_COUNT,
} from "@/lib/storage";
import type { ToolTab, VideoInfo, VideoOutput, ProcessingState, CompressOptions, TrimOptions, GifOptions, AudioFormat, VideoFormat } from "@/types";

type AppState =
  | { phase: "upload" }
  | { phase: "preview"; file: File; info: VideoInfo | null }
  | { phase: "processing"; file: File; info: VideoInfo | null; state: ProcessingState }
  | { phase: "result"; file: File; info: VideoInfo | null; output: VideoOutput }
  | { phase: "error"; file: File; info: VideoInfo | null; error: string };

export default function HomePage() {
  const [appState, setAppState] = useState<AppState>({ phase: "upload" });
  const [activeTab, setActiveTab] = useState<ToolTab>("compress");
  const [showPaywall, setShowPaywall] = useState(false);
  const [showLicenseInput, setShowLicenseInput] = useState(false);
  const [remaining, setRemaining] = useState(getRemainingFree());
  const [licensed, setLicensed] = useState(hasValidLicense());

  // Compression state
  const [quality, setQuality] = useState(80);
  const [compressionMode, setCompressionMode] = useState<"quality" | "target-size">("quality");

  // Trim state
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(10);

  // GIF state
  const [gifFps, setGifFps] = useState(10);
  const [gifWidth, setGifWidth] = useState(480);
  const [gifDuration, setGifDuration] = useState(5);

  // Audio state
  const [audioFormat, setAudioFormat] = useState<AudioFormat>("mp3");

  // Merge state
  const [mergeFiles, setMergeFiles] = useState<File[]>([]);

  // Convert state
  const [convertFormat, setConvertFormat] = useState<VideoFormat>("mp4");

  function checkLimit(): boolean {
    if (licensed) return true;
    const r = getRemainingFree();
    setRemaining(r);
    if (r <= 0) {
      setShowPaywall(true);
      return false;
    }
    return true;
  }

  const handleFileSelected = useCallback(async (file: File) => {
    setAppState({ phase: "preview", file, info: null });
    try {
      const info = await getVideoInfo(file);
      setAppState((prev) => prev.phase === "preview" ? { phase: "preview", file, info } : prev);
      // Set default trim range
      setTrimEnd(Math.min(10, Math.round(info.duration)));
    } catch {
      // OK, info is optional for preview
    }
  }, []);

  // ── Compress ──

  const handleCompress = useCallback(async () => {
    if (appState.phase !== "preview" || !appState.file) return;
    if (!checkLimit()) return;

    setAppState({ phase: "processing", file: appState.file, info: appState.info, state: { status: "processing", progress: 0, message: "Compressing..." } });

    try {
      const options: CompressOptions = {
        mode: compressionMode,
        quality,
        format: "mp4",
      };
      if (compressionMode === "target-size") {
        // Target size will be set by TargetSizeInput, use default if not set
        options.targetSizeKB = 10000;
      }
      const output = await compress(
        appState.file,
        options,
        (s) => setAppState((prev) => prev.phase === "processing" ? { ...prev, state: s } : prev)
      );
      if (!licensed) { incrementUsage(); setRemaining(getRemainingFree()); }
      setAppState({ phase: "result", file: appState.file, info: appState.info, output });
    } catch (err) {
      setAppState({ phase: "error", file: appState.file, info: appState.info, error: err instanceof Error ? err.message : "Compression failed." });
    }
  }, [appState, compressionMode, quality, licensed]);

  const handleTargetSizeCompress = useCallback(async (targetKB: number) => {
    if (appState.phase !== "preview" || !appState.file) return;
    if (!checkLimit()) return;

    setAppState({ phase: "processing", file: appState.file, info: appState.info, state: { status: "processing", progress: 0, message: `Aiming for ${targetKB} KB...` } });

    try {
      const output = await compress(
        appState.file,
        { mode: "target-size", targetSizeKB: targetKB, format: "mp4" },
        (s) => setAppState((prev) => prev.phase === "processing" ? { ...prev, state: s } : prev)
      );
      if (!licensed) { incrementUsage(); setRemaining(getRemainingFree()); }
      setAppState({ phase: "result", file: appState.file, info: appState.info, output });
    } catch (err) {
      setAppState({ phase: "error", file: appState.file, info: appState.info, error: err instanceof Error ? err.message : "Compression failed." });
    }
  }, [appState, licensed]);

  // ── Trim ──

  const handleTrim = useCallback(async () => {
    if (appState.phase !== "preview" || !appState.file) return;
    if (!checkLimit()) return;

    setAppState({ phase: "processing", file: appState.file, info: appState.info, state: { status: "processing", progress: 0, message: "Trimming..." } });

    try {
      const output = await trimVideo(
        appState.file,
        { start: trimStart, end: trimEnd },
        (s) => setAppState((prev) => prev.phase === "processing" ? { ...prev, state: s } : prev)
      );
      if (!licensed) { incrementUsage(); setRemaining(getRemainingFree()); }
      setAppState({ phase: "result", file: appState.file, info: appState.info, output });
    } catch (err) {
      setAppState({ phase: "error", file: appState.file, info: appState.info, error: err instanceof Error ? err.message : "Trim failed." });
    }
  }, [appState, trimStart, trimEnd, licensed]);

  // ── GIF ──

  const handleGif = useCallback(async () => {
    if (appState.phase !== "preview" || !appState.file) return;
    if (!checkLimit()) return;

    setAppState({ phase: "processing", file: appState.file, info: appState.info, state: { status: "processing", progress: 0, message: "Converting to GIF..." } });

    try {
      const output = await videoToGif(
        appState.file,
        { fps: gifFps, width: gifWidth, duration: gifDuration, quality: 15 },
        (s) => setAppState((prev) => prev.phase === "processing" ? { ...prev, state: s } : prev)
      );
      if (!licensed) { incrementUsage(); setRemaining(getRemainingFree()); }
      setAppState({ phase: "result", file: appState.file, info: appState.info, output });
    } catch (err) {
      setAppState({ phase: "error", file: appState.file, info: appState.info, error: err instanceof Error ? err.message : "GIF conversion failed." });
    }
  }, [appState, gifFps, gifWidth, gifDuration, licensed]);

  // ── Audio ──

  const handleAudio = useCallback(async () => {
    if (appState.phase !== "preview" || !appState.file) return;
    if (!checkLimit()) return;

    setAppState({ phase: "processing", file: appState.file, info: appState.info, state: { status: "processing", progress: 0, message: "Extracting audio..." } });

    try {
      const output = await extractAudio(
        appState.file,
        audioFormat,
        (s) => setAppState((prev) => prev.phase === "processing" ? { ...prev, state: s } : prev)
      );
      if (!licensed) { incrementUsage(); setRemaining(getRemainingFree()); }
      setAppState({ phase: "result", file: appState.file, info: appState.info, output });
    } catch (err) {
      setAppState({ phase: "error", file: appState.file, info: appState.info, error: err instanceof Error ? err.message : "Audio extraction failed." });
    }
  }, [appState, audioFormat, licensed]);

  // ── Merge ──

  const handleMerge = useCallback(async () => {
    if (mergeFiles.length < 2) return;
    if (!checkLimit()) return;

    // Use first file as placeholder for appState machine
    const placeholder = mergeFiles[0];
    setAppState({ phase: "processing", file: placeholder, info: null, state: { status: "processing", progress: 0, message: `Merging ${mergeFiles.length} videos...` } });

    try {
      const output = await mergeVideos(
        mergeFiles,
        (s) => setAppState((prev) => prev.phase === "processing" ? { ...prev, state: s } : prev)
      );
      if (!licensed) { incrementUsage(); setRemaining(getRemainingFree()); }
      setAppState({ phase: "result", file: placeholder, info: null, output });
      setMergeFiles([]);
    } catch (err) {
      setAppState({ phase: "error", file: placeholder, info: null, error: err instanceof Error ? err.message : "Merge failed." });
    }
  }, [mergeFiles, licensed]);

  function removeMergeFile(index: number) {
    setMergeFiles((prev) => prev.filter((_, i) => i !== index));
  }

  // ── Convert ──

  const handleConvert = useCallback(async () => {
    if (appState.phase !== "preview" || !appState.file) return;
    if (!checkLimit()) return;

    setAppState({ phase: "processing", file: appState.file, info: appState.info, state: { status: "processing", progress: 0, message: `Converting to ${convertFormat.toUpperCase()}...` } });

    try {
      const output = await convertVideo(
        appState.file,
        convertFormat,
        (s) => setAppState((prev) => prev.phase === "processing" ? { ...prev, state: s } : prev)
      );
      if (!licensed) { incrementUsage(); setRemaining(getRemainingFree()); }
      setAppState({ phase: "result", file: appState.file, info: appState.info, output });
    } catch (err) {
      setAppState({ phase: "error", file: appState.file, info: appState.info, error: err instanceof Error ? err.message : "Conversion failed." });
    }
  }, [appState, convertFormat, licensed]);

  // ── Reset ──

  function handleReset() {
    setAppState({ phase: "upload" });
    setShowPaywall(false);
    setShowLicenseInput(false);
    setMergeFiles([]);
  }

  function handleLicenseActivated() {
    setLicensed(true);
    setShowLicenseInput(false);
    setShowPaywall(false);
  }

  // ── Render ──

  return (
    <div className="min-h-screen bg-zinc-50">
      <Header
        onUpgradeClick={
          !licensed ? () => setShowLicenseInput(true) : undefined
        }
      />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
        {/* Hero */}
        {appState.phase === "upload" && (
          <div className="mb-8 text-center">
            <h1 className="text-3xl sm:text-4xl font-bold text-zinc-900 tracking-tight">
              Video Tools,{" "}
              <span className="text-violet-500">100% Private</span>
            </h1>
            <p className="mt-3 text-base text-zinc-500 max-w-lg mx-auto">
              Compress, trim, and convert videos right in your browser. Nothing is uploaded —
              your files never leave your device.
            </p>
          </div>
        )}

        {/* License info + remaining */}
        {appState.phase !== "upload" && !licensed && (
          <div className="mb-4 flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm">
            <span className="text-zinc-500">
              Free: <strong className="text-zinc-700">{remaining}</strong> remaining today
            </span>
            <button
              onClick={() => setShowLicenseInput(true)}
              className="text-violet-500 font-medium hover:text-violet-600"
            >
              Unlock
            </button>
          </div>
        )}

        {licensed && appState.phase !== "upload" && (
          <div className="mb-4 rounded-xl border border-violet-200 bg-violet-50 px-4 py-2 text-sm text-violet-700 font-medium">
            ✓ Licensed — unlimited processing
          </div>
        )}

        {/* Paywall overlay */}
        {showPaywall && (
          <Paywall
            onActivate={() => { setShowPaywall(false); setShowLicenseInput(true); }}
            remaining={remaining}
            dailyLimit={DAILY_LIMIT_COUNT}
          />
        )}

        {/* License input overlay */}
        {showLicenseInput && (
          <LicenseInput
            onActivated={handleLicenseActivated}
            onCancel={() => setShowLicenseInput(false)}
          />
        )}

        {/* Tool tabs */}
        {!showPaywall && !showLicenseInput && (
          <>
            {appState.phase === "upload" && (
              <div className="mb-6 flex justify-center">
                <div className="inline-flex rounded-xl bg-white border border-zinc-200 p-1">
                  {(["compress", "trim", "gif", "audio", "merge", "convert"] as ToolTab[]).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                        activeTab === tab
                          ? "bg-violet-500 text-white shadow-sm"
                          : "text-zinc-500 hover:text-zinc-700"
                      }`}
                    >
                      {tab === "compress" ? "Compress" : tab === "trim" ? "Trim" : tab === "gif" ? "GIF" : tab === "audio" ? "Audio" : tab === "merge" ? "Merge" : "Convert"}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Upload / Preview / Processing / Result */}
            {(appState.phase === "upload" || appState.phase === "preview" || appState.phase === "processing" || appState.phase === "result" || appState.phase === "error") && (
              <div className="space-y-6">
                {/* Merge tab: multi-file upload + file list (standalone flow) */}
                {activeTab === "merge" && appState.phase === "upload" && (
                  <>
                    <UploadZone
                      onFileSelected={() => {}} // unused in merge mode
                      onFilesAdded={(files) => setMergeFiles((prev) => [...prev, ...files])}
                      multiple
                    />
                    {mergeFiles.length > 0 && (
                      <div className="rounded-2xl border border-zinc-200 bg-white p-4">
                        <p className="text-sm font-medium text-zinc-700 mb-2">
                          {mergeFiles.length} video{mergeFiles.length > 1 ? "s" : ""} selected
                          {mergeFiles.length < 2 && (
                            <span className="text-zinc-400 font-normal"> — add at least 2 to merge</span>
                          )}
                        </p>
                        <ul className="space-y-1 mb-4">
                          {mergeFiles.map((f, i) => (
                            <li key={i} className="flex items-center justify-between rounded-lg bg-zinc-50 px-3 py-1.5 text-sm text-zinc-600">
                              <span className="truncate mr-2">{f.name} <span className="text-zinc-400">({formatBytes(f.size)})</span></span>
                              <button
                                onClick={() => removeMergeFile(i)}
                                className="shrink-0 text-zinc-400 hover:text-red-500 transition-colors"
                              >
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            </li>
                          ))}
                        </ul>
                        <button
                          onClick={handleMerge}
                          disabled={mergeFiles.length < 2}
                          className="w-full rounded-xl bg-violet-500 py-2.5 text-sm font-semibold text-white hover:bg-violet-600 transition-colors active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Merge {mergeFiles.length >= 2 ? `${mergeFiles.length} Videos` : "Videos"}
                        </button>
                      </div>
                    )}
                  </>
                )}

                {/* Upload area (always visible in upload phase, hidden otherwise unless reset) */}
                {activeTab !== "merge" && (appState.phase === "upload" || appState.phase === "preview") && (
                  <UploadZone
                    onFileSelected={handleFileSelected}
                    disabled={appState.phase === "preview"}
                  />
                )}

                {/* Preview */}
                {appState.phase === "preview" && appState.file && (
                  <VideoPreview
                    url={URL.createObjectURL(appState.file)}
                    info={appState.info ? { duration: appState.info.duration, width: appState.info.width, height: appState.info.height } : undefined}
                  />
                )}

                {/* Processing */}
                {appState.phase === "processing" && (
                  <div className="flex flex-col items-center gap-3 py-8">
                    <div className="h-2 w-64 overflow-hidden rounded-full bg-zinc-200">
                      <div
                        className="h-full rounded-full bg-violet-500 transition-all duration-300"
                        style={{ width: `${appState.state.progress}%` }}
                      />
                    </div>
                    <p className="text-sm text-zinc-500">{appState.state.message}</p>
                  </div>
                )}

                {/* Result */}
                {appState.phase === "result" && appState.output && (
                  <div className="space-y-4">
                    <OutputPreview output={appState.output} label="Result" />
                    <div className="flex flex-wrap items-center gap-3">
                      <DownloadButton
                        output={appState.output}
                        filename={getOutputFilename(appState.file.name, activeTab, appState.output.format)}
                      />
                      <button
                        onClick={handleReset}
                        className="rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-600 hover:bg-zinc-50 transition-colors"
                      >
                        New File
                      </button>
                      {/* Re-process button */}
                      <button
                        onClick={handleReset}
                        className="text-sm text-zinc-400 hover:text-zinc-600 transition-colors"
                      >
                        Try again
                      </button>
                    </div>
                  </div>
                )}

                {/* Error */}
                {appState.phase === "error" && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-center">
                    <p className="text-sm text-red-600">{appState.error}</p>
                    <button
                      onClick={handleReset}
                      className="mt-2 text-sm font-medium text-red-600 hover:text-red-700"
                    >
                      Try again
                    </button>
                  </div>
                )}

                {/* Controls for compress tab */}
                {appState.phase === "preview" && activeTab === "compress" && (
                  <ControlsCard>
                    <div className="flex gap-2 mb-4">
                      <button
                        onClick={() => setCompressionMode("quality")}
                        className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
                          compressionMode === "quality"
                            ? "bg-violet-500 text-white"
                            : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200"
                        }`}
                      >
                        By Quality
                      </button>
                      <button
                        onClick={() => setCompressionMode("target-size")}
                        className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
                          compressionMode === "target-size"
                            ? "bg-violet-500 text-white"
                            : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200"
                        }`}
                      >
                        Target Size
                      </button>
                    </div>

                    {compressionMode === "quality" ? (
                      <>
                        <QualitySlider value={quality} onChange={setQuality} />
                        <button
                          onClick={handleCompress}
                          className="mt-4 w-full rounded-xl bg-violet-500 py-2.5 text-sm font-semibold text-white hover:bg-violet-600 transition-colors active:scale-[0.98]"
                        >
                          Compress Video
                        </button>
                      </>
                    ) : (
                      <TargetSizeInput
                        onApply={handleTargetSizeCompress}
                        originalKB={appState.file ? Math.round(appState.file.size / 1024) : undefined}
                      />
                    )}
                  </ControlsCard>
                )}

                {/* Controls for trim tab */}
                {appState.phase === "preview" && activeTab === "trim" && (
                  <ControlsCard>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block mb-1 text-sm font-medium text-zinc-700">Start (seconds)</label>
                        <input
                          type="number"
                          min={0}
                          max={appState.info ? Math.max(0, appState.info.duration - 1) : 999}
                          value={trimStart}
                          onChange={(e) => setTrimStart(Number(e.target.value))}
                          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-violet-400 focus:outline-none focus:ring-1 focus:ring-violet-400"
                        />
                      </div>
                      <div>
                        <label className="block mb-1 text-sm font-medium text-zinc-700">End (seconds)</label>
                        <input
                          type="number"
                          min={1}
                          max={appState.info?.duration ?? 999}
                          value={trimEnd}
                          onChange={(e) => setTrimEnd(Number(e.target.value))}
                          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-violet-400 focus:outline-none focus:ring-1 focus:ring-violet-400"
                        />
                      </div>
                    </div>
                    <button
                      onClick={handleTrim}
                      disabled={trimEnd <= trimStart}
                      className="mt-4 w-full rounded-xl bg-violet-500 py-2.5 text-sm font-semibold text-white hover:bg-violet-600 transition-colors active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Trim Video
                    </button>
                  </ControlsCard>
                )}

                {/* Controls for GIF tab */}
                {appState.phase === "preview" && activeTab === "gif" && (
                  <ControlsCard>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block mb-1 text-sm font-medium text-zinc-700">FPS</label>
                        <select
                          value={gifFps}
                          onChange={(e) => setGifFps(Number(e.target.value))}
                          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-violet-400 focus:outline-none"
                        >
                          {[5, 8, 10, 12, 15, 20, 24].map((f) => (
                            <option key={f} value={f}>{f}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block mb-1 text-sm font-medium text-zinc-700">Width</label>
                        <select
                          value={gifWidth}
                          onChange={(e) => setGifWidth(Number(e.target.value))}
                          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-violet-400 focus:outline-none"
                        >
                          {[240, 320, 480, 640, 720, 960].map((w) => (
                            <option key={w} value={w}>{w}px</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block mb-1 text-sm font-medium text-zinc-700">Duration</label>
                        <select
                          value={gifDuration}
                          onChange={(e) => setGifDuration(Number(e.target.value))}
                          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-violet-400 focus:outline-none"
                        >
                          {[1, 2, 3, 5, 8, 10, 15].map((d) => (
                            <option key={d} value={d}>{d}s</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <button
                      onClick={handleGif}
                      className="mt-4 w-full rounded-xl bg-violet-500 py-2.5 text-sm font-semibold text-white hover:bg-violet-600 transition-colors active:scale-[0.98]"
                    >
                      Convert to GIF
                    </button>
                  </ControlsCard>
                )}

                {/* Controls for audio tab */}
                {appState.phase === "preview" && activeTab === "audio" && (
                  <ControlsCard>
                    <div className="flex items-center gap-4">
                      <div className="flex-1">
                        <label className="block mb-1 text-sm font-medium text-zinc-700">Output Format</label>
                        <select
                          value={audioFormat}
                          onChange={(e) => setAudioFormat(e.target.value as AudioFormat)}
                          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-violet-400 focus:outline-none"
                        >
                          <option value="mp3">MP3 (compressed, smaller)</option>
                          <option value="wav">WAV (lossless, larger)</option>
                        </select>
                      </div>
                    </div>
                    <button
                      onClick={handleAudio}
                      className="mt-4 w-full rounded-xl bg-violet-500 py-2.5 text-sm font-semibold text-white hover:bg-violet-600 transition-colors active:scale-[0.98]"
                    >
                      Extract Audio
                    </button>
                  </ControlsCard>
                )}

                {/* Controls for convert tab */}
                {appState.phase === "preview" && activeTab === "convert" && (
                  <ControlsCard>
                    <div className="flex items-center gap-4">
                      <div className="flex-1">
                        <label className="block mb-1 text-sm font-medium text-zinc-700">Convert To</label>
                        <select
                          value={convertFormat}
                          onChange={(e) => setConvertFormat(e.target.value as VideoFormat)}
                          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-violet-400 focus:outline-none"
                        >
                          <option value="mp4">MP4 — best compatibility</option>
                          <option value="webm">WebM — web optimized</option>
                          <option value="mov">MOV — Apple QuickTime</option>
                          <option value="avi">AVI — legacy format</option>
                          <option value="mkv">MKV — Matroska container</option>
                        </select>
                      </div>
                    </div>
                    <button
                      onClick={handleConvert}
                      className="mt-4 w-full rounded-xl bg-violet-500 py-2.5 text-sm font-semibold text-white hover:bg-violet-600 transition-colors active:scale-[0.98]"
                    >
                      Convert Video
                    </button>
                  </ControlsCard>
                )}

                {/* Processing indicator for non-upload phases */}
                {appState.phase !== "upload" && (
                  <div className="flex justify-center">
                    <button
                      onClick={handleReset}
                      className="text-sm text-zinc-400 hover:text-zinc-600 transition-colors"
                    >
                      ← Start over
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* Cross-tool footer */}
        <Footer />
      </main>
    </div>
  );
}

function ControlsCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5">
      {children}
    </div>
  );
}

function Footer() {
  return (
    <footer className="mt-16 pt-8 border-t border-zinc-200">
      <div className="text-center">
        <p className="text-xs font-medium text-zinc-400 mb-3">More privacy-first tools</p>
        <div className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm">
          <a href="https://squish-ochre.vercel.app" className="text-zinc-500 hover:text-indigo-500 transition-colors">Squish — Images</a>
          <span className="text-zinc-300">·</span>
          <a href="https://chop-xi.vercel.app" className="text-zinc-500 hover:text-indigo-500 transition-colors">Chop — Audio</a>
          <span className="text-zinc-300">·</span>
          <a href="https://fold-tau.vercel.app" className="text-zinc-500 hover:text-indigo-500 transition-colors">Fold — PDF</a>
          <span className="text-zinc-300">·</span>
          <span className="text-violet-500 font-medium">VidSnap — Video</span>
        </div>
        <p className="mt-4 text-xs text-zinc-400">
          All tools process files locally. Nothing is ever uploaded.
        </p>
      </div>
    </footer>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getOutputFilename(originalName: string, tool: ToolTab, format: string): string {
  const base = originalName.replace(/\.[^.]+$/, "");
  switch (tool) {
    case "compress": return `${base}-compressed.${format}`;
    case "trim": return `${base}-trimmed.${format}`;
    case "gif": return `${base}.gif`;
    case "audio": return `${base}.${format}`;
    case "merge": return `merged.${format}`;
    case "convert": return `${base}.${format}`;
  }
}
