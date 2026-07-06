/**
 * Generate license keys for VidSnap.
 *
 * Usage: npx tsx scripts/generate-keys.ts
 *
 * Outputs product-specific keys (VID-*) and universal keys (ZGY-*).
 * Universal keys work across all four products: Chop, Squish, Fold, VidSnap.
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

function generateKey(prefix: string, productCode: string): string {
  const segment = (): string =>
    Math.random().toString(36).slice(2, 6).toUpperCase();
  const suffix = segment() + segment() + segment();
  return `${productCode}-${(prefix + suffix).slice(0, 4).toUpperCase()}-${segment()}-${segment()}`;
}

// Generate product-specific keys
console.log("=== VidSnap Product Keys (VID-*) ===\n");
for (let i = 0; i < 10; i++) {
  const prefix = VID_PREFIXES[Math.floor(Math.random() * VID_PREFIXES.length)];
  console.log(`  "${generateKey(prefix, "VID")}",`);
}

// Generate universal keys
console.log("\n=== Universal Keys (ZGY-* — works in all 4 products) ===\n");
for (let i = 0; i < 5; i++) {
  const prefix = ZGY_PREFIXES[Math.floor(Math.random() * ZGY_PREFIXES.length)];
  console.log(`  "${generateKey(prefix, "ZGY")}",`);
}

console.log("\nDone! Copy the keys above into your license files.\n");
