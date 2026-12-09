// Fails the build if a travel guide has no share image at public/images/og/<slug>.jpg.
// Fix by running: python scripts/make-og-images.py
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(join(root, "src/lib/travel-guides.ts"), "utf8");
const slugs = [...source.matchAll(/\n {4}slug: "([^"]+)"/g)].map((m) => m[1]);
const missing = slugs.filter((slug) => !existsSync(join(root, "public/images/og", `${slug}.jpg`)));

if (missing.length) {
  console.error(`Missing share images for: ${missing.join(", ")}`);
  console.error("Run: python scripts/make-og-images.py");
  process.exit(1);
}
console.log(`Share images present for all ${slugs.length} guides.`);
