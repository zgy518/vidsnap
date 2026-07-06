"use client";

import { useRef, useState, type DragEvent, type ChangeEvent } from "react";

interface UploadZoneProps {
  onFileSelected: (file: File) => void;
  disabled?: boolean;
  accept?: string;
  maxSizeMB?: number;
  multiple?: boolean;
  onFilesAdded?: (files: File[]) => void;
}

export function UploadZone({
  onFileSelected,
  disabled = false,
  accept = "video/*",
  maxSizeMB = 500,
  multiple = false,
  onFilesAdded,
}: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function validateFile(file: File): boolean {
    if (maxSizeMB && file.size > maxSizeMB * 1024 * 1024) {
      setError(`File too large. Maximum ${maxSizeMB}MB.`);
      return false;
    }

    const videoTypes = ["video/mp4", "video/webm", "video/quicktime", "video/x-msvideo", "video/avi"];
    if (!file.type || (!videoTypes.includes(file.type) && !file.name.match(/\.(mp4|webm|mov|avi|mkv)$/i))) {
      setError("Please select a video file (MP4, WebM, MOV, AVI, MKV).");
      return false;
    }

    return true;
  }

  function validateAndSelect(file: File) {
    setError(null);
    if (validateFile(file)) onFileSelected(file);
  }

  function handleDragOver(e: DragEvent) {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  }

  function handleDragLeave() {
    setIsDragging(false);
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;

    if (multiple && onFilesAdded) {
      const files = Array.from(e.dataTransfer.files).filter(validateFile);
      if (files.length > 0) { setError(null); onFilesAdded(files); }
    } else {
      const file = e.dataTransfer.files[0];
      if (file) validateAndSelect(file);
    }
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    if (multiple && onFilesAdded) {
      const files = Array.from(e.target.files || []).filter(validateFile);
      if (files.length > 0) { setError(null); onFilesAdded(files); }
    } else {
      const file = e.target.files?.[0];
      if (file) validateAndSelect(file);
    }
  }

  return (
    <div className="w-full">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        className={`
          relative cursor-pointer rounded-2xl border-2 border-dashed p-10 sm:p-14 text-center transition-all duration-200
          ${isDragging
            ? "border-violet-400 bg-violet-50 scale-[1.01]"
            : "border-zinc-300 bg-zinc-50 hover:border-violet-300 hover:bg-violet-50/50"
          }
          ${disabled ? "opacity-50 cursor-not-allowed" : ""}
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleChange}
          className="hidden"
          disabled={disabled}
        />

        <div className="flex flex-col items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-500">
            <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
          </div>
          <div>
            <p className="text-base font-medium text-zinc-700">
              Drop your video here or <span className="text-violet-500">browse</span>
            </p>
            <p className="mt-1 text-sm text-zinc-400">
              MP4, WebM, MOV, AVI, MKV — up to {maxSizeMB}MB
            </p>
          </div>
        </div>
      </div>

      {error && (
        <p className="mt-3 text-sm text-red-500 text-center">{error}</p>
      )}
    </div>
  );
}
