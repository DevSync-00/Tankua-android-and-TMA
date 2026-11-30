// Copies the canonical passport modules (src/passport) to the apps that cannot
// import from the mobile app's source tree. Run after editing any of them:
//   node scripts/sync-passport-art.mjs
import { copyFileSync, mkdirSync } from 'node:fs';

export const PASSPORT_COPIES = [
  ['src/passport/art.js', 'telegram-mini-app/app/passport/art.js'],
  ['src/passport/model.js', 'telegram-mini-app/app/passport/model.js'],
  ['src/passport/annualHtml.js', 'telegram-mini-app/app/passport/annualHtml.js'],
  ['src/passport/art.js', 'web/apps/admin/src/lib/passportArt.js'],
];

if (process.argv[1]?.endsWith('sync-passport-art.mjs')) {
  mkdirSync(new URL('../telegram-mini-app/app/passport/', import.meta.url), { recursive: true });
  for (const [source, target] of PASSPORT_COPIES) {
    copyFileSync(new URL(`../${source}`, import.meta.url), new URL(`../${target}`, import.meta.url));
    console.log(`${source} -> ${target}`);
  }
}
