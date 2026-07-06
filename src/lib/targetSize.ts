import type { VideoOutput } from "@/types";

/**
 * Binary search over quality to hit a target file size.
 *
 * Ported from Squish's image compression algorithm, adapted for video.
 *
 * CRF quality range: 0-100 (maps to CRF 51-18 internally).
 * Lower quality = smaller file.
 *
 * Runs up to 8 iterations. Tolerates ±8% from target (video CRF
 * is less precise than image quality compression).
 */
export async function binarySearchTargetSize(
  file: File,
  targetBytes: number,
  compressFn: (quality: number) => Promise<VideoOutput>,
): Promise<VideoOutput> {
  const TOLERANCE = 0.08; // ±8%
  const MAX_ITERATIONS = 8;

  let lo = 1;   // worst quality
  let hi = 100; // best quality
  let best: VideoOutput | null = null;

  for (let i = 0; i < MAX_ITERATIONS; i++) {
    const mid = Math.round((lo + hi) / 2);
    const result = await compressFn(mid);

    // Track best result (closest to target)
    if (!best || Math.abs(result.sizeBytes - targetBytes) < Math.abs(best.sizeBytes - targetBytes)) {
      best = result;
    }

    // Within tolerance — done
    const ratio = result.sizeBytes / targetBytes;
    if (ratio >= 1 - TOLERANCE && ratio <= 1 + TOLERANCE) {
      return result;
    }

    if (result.sizeBytes > targetBytes) {
      // File too big → need lower quality
      hi = mid - 1;
    } else {
      // File too small → can increase quality
      lo = mid + 1;
    }
  }

  // Return best approximation
  return best!;
}
