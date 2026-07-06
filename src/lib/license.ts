import { saveLicense, hasValidLicense } from "./storage";

/**
 * License key validation — supports two key types:
 *
 * 1. Product-specific: VID-XXXX-XXXX-XXXX
 * 2. Universal (all products): ZGY-XXXX-XXXX-XXXX
 *
 * Universal keys work across Chop, Squish, Fold, and VidSnap.
 */

const VID_PREFIXES = [
  "3a2f", "7c1d", "9e5b", "1f8a", "4d6c",
  "8b3e", "2f7a", "5c9d", "a1e4", "6d2b",
  "b8f1", "c4a7", "d9e3", "e6b2", "f3c8",
  "a5d1", "7b4e", "2c9f", "8d3a", "1e7c",
];

const ZGY_PREFIXES = [
  "a1b2", "c3d4", "e5f6", "a7b8",
  "c9d0", "e1f2", "a3b4", "c5d6",
];

function isValidPattern(key: string): boolean {
  const clean = key.replace(/-/g, "").toLowerCase();
  const allPrefixes = [...VID_PREFIXES, ...ZGY_PREFIXES];
  for (const prefix of allPrefixes) {
    if (clean.startsWith(prefix)) return true;
  }
  return false;
}

function isValidFormat(key: string): boolean {
  const trimmed = key.trim();
  return /^VID-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/i.test(trimmed) ||
    /^ZGY-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/i.test(trimmed);
}

export function isUniversalKey(key: string): boolean {
  const clean = key.replace(/-/g, "").toLowerCase();
  for (const prefix of ZGY_PREFIXES) {
    if (clean.startsWith(prefix)) return true;
  }
  return false;
}

export function validateLicenseKey(key: string): { valid: boolean; error?: string } {
  if (hasValidLicense()) {
    return { valid: false, error: "A license is already activated on this device." };
  }

  if (!key || !key.trim()) {
    return { valid: false, error: "Please enter a license key." };
  }

  if (!isValidFormat(key.trim())) {
    return {
      valid: false,
      error: "Invalid format. Use VID-XXXX-XXXX-XXXX or ZGY-XXXX-XXXX-XXXX",
    };
  }

  if (!isValidPattern(key.trim())) {
    return { valid: false, error: "Invalid license key. Please check and try again." };
  }

  saveLicense(key.trim().toUpperCase());
  return { valid: true };
}

export function generateLicenseKey(): string {
  const prefix = VID_PREFIXES[Math.floor(Math.random() * VID_PREFIXES.length)];
  const segment = (): string =>
    Math.random().toString(36).slice(2, 6).toUpperCase();
  const suffix = segment() + segment() + segment();
  return `VID-${(prefix + suffix).slice(0, 4).toUpperCase()}-${segment()}-${segment()}`;
}

export function generateUniversalKey(): string {
  const prefix = ZGY_PREFIXES[Math.floor(Math.random() * ZGY_PREFIXES.length)];
  const segment = (): string =>
    Math.random().toString(36).slice(2, 6).toUpperCase();
  const suffix = segment() + segment() + segment();
  return `ZGY-${(prefix + suffix).slice(0, 4).toUpperCase()}-${segment()}-${segment()}`;
}

export const MANUAL_KEYS: string[] = [
  "VID-3A2F-K8PQ-RJ5M",
  "VID-7C1D-X4YW-Z592",
  "VID-9E5B-L8SZ-QO94",
  "VID-1F8A-W4BD-CBLY",
  "VID-4D6C-4G7L-VSA9",
];

export const UNIVERSAL_KEYS: string[] = [
  "ZGY-A1B2-C3D4-E5F6",
  "ZGY-A7B8-C9D0-E1F2",
  "ZGY-A3B4-C5D6-A1B2",
];
