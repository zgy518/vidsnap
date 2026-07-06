import { compressVideo } from "./ffmpeg";
import { binarySearchTargetSize } from "./targetSize";
import type { CompressOptions, VideoOutput, ProcessingState } from "@/types";

/**
 * Compress video with optional target-size mode.
 *
 * For "quality" mode: uses direct CRF encoding (fast, one pass).
 * For "target-size" mode: uses binary search over CRF values to
 * converge on the exact desired file size.
 */
export async function compress(
  file: File,
  options: CompressOptions,
  onProgress?: (state: ProcessingState) => void
): Promise<VideoOutput> {
  if (options.mode === "quality") {
    return compressVideo(file, { ...options, mode: "quality" }, onProgress);
  }

  // Target-size mode: run binary search across CRF range
  const targetKB = options.targetSizeKB ?? 5000;

  // First, check if the file is already under the target
  if (file.size <= targetKB * 1024) {
    // Return the original with minor re-encoding to unify format
    onProgress?.({ status: "processing", progress: 50, message: "File already within target size..." });
    return compressVideo(file, { mode: "quality", quality: 95, format: options.format }, onProgress);
  }

  const result = await binarySearchTargetSize(
    file,
    targetKB * 1024,
    async (quality: number, signal?: AbortSignal) => {
      return compressVideo(
        file,
        { mode: "quality", quality, format: options.format },
        onProgress
      );
    }
  );

  return result;
}
