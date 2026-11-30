// Tankua Travel Passport artwork: palettes, place motifs, the Ethiopia map and
// SVG markup builders. Pure data and functions with no React, so the same
// file draws the cards in the mobile app, the Telegram Mini App, the admin
// preview and the annual PDF.
//
// CANONICAL COPY. telegram-mini-app/app/passportArt.js and
// web/apps/admin/src/lib/passportArt.js are copies made by
// `node scripts/sync-passport-art.mjs`; tests fail if they drift.
// Motif and palette keys must match the CHECK lists in
// supabase/migrations/20261130000000_travel_passport.sql.

// ---------------------------------------------------------------------------
// Palettes. `base`/`base2` paint the card, `deep` cuts shadows into the motif,
// `ink` draws lines and text on the card, `accent` lights the motif, `stamp`
// is the ink colour of the place's stamp on passport paper.
// ---------------------------------------------------------------------------
export const PALETTES = {
  sandstone: { label: 'Sandstone', base: '#7c2f22', base2: '#b0553a', deep: '#4e1a12', ink: '#fde8d2', accent: '#f2b36b', stamp: '#a3402a' },
  royal: { label: 'Royal green', base: '#123a2f', base2: '#2c6b4f', deep: '#0a241d', ink: '#f3ead2', accent: '#e2b450', stamp: '#1f5a44' },
  obsidian: { label: 'Obsidian', base: '#1d1f24', base2: '#3d4048', deep: '#0e0f12', ink: '#ece6d8', accent: '#d4a64a', stamp: '#3a3d45' },
  harar: { label: 'Harar blue', base: '#143d63', base2: '#2a76a3', deep: '#0b243b', ink: '#fdf0e6', accent: '#f08aa2', stamp: '#1d5a8c' },
  highland: { label: 'Highland', base: '#1f4d2b', base2: '#4b8a4a', deep: '#12301a', ink: '#f4f0dc', accent: '#f1c453', stamp: '#2e6b3a' },
  lake: { label: 'Lake', base: '#0f4c6b', base2: '#2f8fb0', deep: '#082f44', ink: '#eef8fb', accent: '#ffd27a', stamp: '#16678f' },
  salt: { label: 'Salt & sulphur', base: '#e6dcbc', base2: '#f8f3e1', deep: '#b3a57a', ink: '#4a4126', accent: '#a9b82c', stamp: '#8a7b2c' },
  lava: { label: 'Lava', base: '#1a1414', base2: '#3b1d16', deep: '#0b0808', ink: '#f8e6d6', accent: '#ff6a2b', stamp: '#b8401c' },
  savanna: { label: 'Savanna', base: '#7a4a17', base2: '#c0853a', deep: '#4b2c0b', ink: '#fff3dc', accent: '#ffd166', stamp: '#94591c' },
  coffee: { label: 'Coffee', base: '#3b2418', base2: '#6e4630', deep: '#22140d', ink: '#f6e9da', accent: '#d9a066', stamp: '#5c3826' },
  gold: { label: 'Tankua gold', base: '#0a1a2f', base2: '#1d3557', deep: '#050e1a', ink: '#fffaf0', accent: '#ffb800', stamp: '#1d3557' },
  mist: { label: 'Mist', base: '#34495e', base2: '#6c8aa3', deep: '#1f2d3a', ink: '#f2f6f8', accent: '#c7e0a1', stamp: '#3f5b73' },
};

export const EDITIONS = {
  classic: { label: 'Classic', foil: null },
  rare: { label: 'Rare', foil: '#dfe6ee' },
  legendary: { label: 'Legendary', foil: '#f3c969' },
};

export const PAPER = { page: '#f7f0df', pageDeep: '#ebe0c6', line: '#d8c9a6', ink: '#2b2418', muted: '#7a6c52' };
export const COVER = { leather: '#0f2238', leatherDeep: '#081626', gold: '#e6b85c', goldSoft: '#b8913f' };

// ---------------------------------------------------------------------------
// Motifs, drawn on a 100 x 100 grid. Each shape is
// { k: 'path'|'rect'|'circle'|'ellipse'|'line'|'polygon', ...geometry,
//   f: fill role, s: stroke role, w: stroke width, o: opacity, c: cut-out }
// where a role is a palette key ('ink', 'accent', 'deep', 'base', 'base2').
// `c: 1` marks a dark fill that is a hole in the shape under it (a window, a
// door): stamps print it as bare paper. Other dark fills print as a tint.
// ---------------------------------------------------------------------------

const range = (n) => Array.from({ length: n }, (_, i) => i);
const r1 = (n) => Math.round(n * 10) / 10;

function petals(count, cx, cy, inner, outer, width) {
  return range(count).map((i) => {
    const a = (Math.PI * 2 * i) / count;
    const ax = Math.cos(a);
    const ay = Math.sin(a);
    const px = -ay * width;
    const py = ax * width;
    const x1 = cx + ax * inner;
    const y1 = cy + ay * inner;
    const x2 = cx + ax * outer;
    const y2 = cy + ay * outer;
    const mx = cx + ax * ((inner + outer) / 2);
    const my = cy + ay * ((inner + outer) / 2);
    return {
      k: 'path',
      d: `M${r1(x1)} ${r1(y1)} Q${r1(mx + px)} ${r1(my + py)} ${r1(x2)} ${r1(y2)} Q${r1(mx - px)} ${r1(my - py)} ${r1(x1)} ${r1(y1)} Z`,
      f: 'accent',
    };
  });
}

function hexagon(cx, cy, r) {
  return range(6).map((i) => {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    return `${r1(cx + r * Math.cos(a))},${r1(cy + r * Math.sin(a))}`;
  }).join(' ');
}

const waves = (y, o = 1) => ({ k: 'path', d: `M8 ${y} Q16 ${y - 4} 24 ${y} T40 ${y} T56 ${y} T72 ${y} T88 ${y}`, s: 'ink', w: 1.8, o });

export const MOTIFS = {
  // Bete Giyorgis seen from above: a cross carved down into its trench.
  'rock-church': {
    label: 'Rock-hewn church',
    shapes: [
      { k: 'rect', x: 10, y: 10, width: 80, height: 80, rx: 5, f: 'deep', o: 0.55 },
      { k: 'rect', x: 14, y: 14, width: 72, height: 72, rx: 3, s: 'ink', w: 0.8, o: 0.35 },
      { k: 'path', d: 'M36 15 H64 V36 H85 V64 H64 V85 H36 V64 H15 V36 H36 Z', f: 'accent' },
      { k: 'path', d: 'M40 20 H60 V40 H80 V60 H60 V80 H40 V60 H20 V40 H40 Z', s: 'deep', w: 1.8 },
      { k: 'path', d: 'M44 26 H56 V44 H74 V56 H56 V74 H44 V56 H26 V44 H44 Z', s: 'deep', w: 1.3 },
      { k: 'path', d: 'M47.5 33 H52.5 V47.5 H67 V52.5 H52.5 V67 H47.5 V52.5 H33 V47.5 H47.5 Z', f: 'deep', o: 0.85, c: 1 },
      { k: 'circle', cx: 50, cy: 50, r: 2.2, f: 'ink' },
    ],
  },
  // Fasil Ghebbi: a crenellated keep between domed round towers.
  castle: {
    label: 'Royal castle',
    shapes: [
      { k: 'circle', cx: 50, cy: 30, r: 16, f: 'ink', o: 0.12 },
      { k: 'rect', x: 16, y: 42, width: 16, height: 42, f: 'accent' },
      { k: 'path', d: 'M15 42 Q24 26 33 42 Z', f: 'ink' },
      { k: 'rect', x: 68, y: 34, width: 16, height: 50, f: 'accent' },
      { k: 'path', d: 'M67 34 Q76 16 85 34 Z', f: 'ink' },
      { k: 'path', d: 'M32 84 V48 H36 V42 H41 V48 H45 V42 H50 V48 H55 V42 H59 V48 H64 V42 H68 V84 Z', f: 'accent', o: 0.9 },
      { k: 'path', d: 'M44 84 V71 Q50 62 56 71 V84 Z', f: 'deep', c: 1 },
      { k: 'rect', x: 37, y: 56, width: 4, height: 7, rx: 2, f: 'deep', c: 1 },
      { k: 'rect', x: 59, y: 56, width: 4, height: 7, rx: 2, f: 'deep', c: 1 },
      { k: 'rect', x: 22, y: 52, width: 4, height: 7, rx: 2, f: 'deep', c: 1 },
      { k: 'rect', x: 74, y: 46, width: 4, height: 7, rx: 2, f: 'deep', c: 1 },
      { k: 'rect', x: 74, y: 62, width: 4, height: 7, rx: 2, f: 'deep', c: 1 },
      { k: 'rect', x: 8, y: 84, width: 84, height: 3, rx: 1.5, f: 'ink' },
    ],
  },
  // The great stele of Axum with its carved false windows.
  stelae: {
    label: 'Stelae',
    shapes: [
      { k: 'path', d: 'M23 88 V48 Q28.5 39 34 48 V88 Z', f: 'ink', o: 0.45 },
      { k: 'path', d: 'M66 88 V56 Q71 48 76 56 V88 Z', f: 'ink', o: 0.45 },
      { k: 'path', d: 'M41 88 V24 Q50 9 59 24 V88 Z', f: 'accent' },
      ...[34, 46, 58, 70].map((y) => ({ k: 'line', x1: 41, y1: y, x2: 59, y2: y, s: 'deep', w: 1.4 })),
      ...[37, 49, 61].flatMap((y) => [
        { k: 'rect', x: 44.5, y, width: 3.5, height: 5.5, rx: 0.6, f: 'deep', c: 1 },
        { k: 'rect', x: 52, y, width: 3.5, height: 5.5, rx: 0.6, f: 'deep', c: 1 },
      ]),
      { k: 'rect', x: 46.5, y: 76, width: 7, height: 12, rx: 1, f: 'deep', c: 1 },
      { k: 'circle', cx: 50, cy: 20, r: 2, f: 'deep', c: 1 },
      { k: 'rect', x: 10, y: 88, width: 80, height: 3, rx: 1.5, f: 'ink' },
    ],
  },
  // Harar's Jugol wall: a gate arch, decorated wall and a minaret.
  'walled-city': {
    label: 'Walled city',
    shapes: [
      { k: 'path', d: 'M8 86 V54 H14 V50 H20 V54 H26 V50 H32 V54 H68 V50 H74 V54 H80 V50 H86 V54 H92 V86 Z', f: 'accent' },
      { k: 'path', d: 'M35 54 V40 H39 V36 H44 V40 H56 V36 H61 V40 H65 V54 Z', f: 'accent' },
      { k: 'path', d: 'M40 86 V64 Q50 50 60 64 V86 Z', f: 'deep', c: 1 },
      { k: 'path', d: 'M43 86 V66 Q50 56 57 66', s: 'ink', w: 1, o: 0.5 },
      ...[16, 24, 72, 80].map((x) => ({ k: 'circle', cx: x, cy: 66, r: 1.6, f: 'deep', o: 0.8, c: 1 })),
      ...[20, 76].map((x) => ({ k: 'path', d: `M${x - 3} 76 L${x} 72 L${x + 3} 76 L${x} 80 Z`, f: 'deep', o: 0.8, c: 1 })),
      { k: 'rect', x: 75, y: 22, width: 7, height: 28, f: 'ink' },
      { k: 'path', d: 'M73.5 22 L78.5 12 L83.5 22 Z', f: 'ink' },
      { k: 'rect', x: 77, y: 30, width: 3, height: 5, rx: 1.5, f: 'deep', c: 1 },
      { k: 'path', d: 'M22 30 A7 7 0 1 0 29 22 A5.5 5.5 0 1 1 22 30 Z', f: 'ink', o: 0.7 },
    ],
  },
  // A processional cross with looped arms.
  cross: {
    label: 'Processional cross',
    shapes: [
      { k: 'rect', x: 46.5, y: 60, width: 7, height: 26, rx: 2, f: 'accent' },
      { k: 'path', d: 'M42 86 H58 L54 92 H46 Z', f: 'accent' },
      { k: 'circle', cx: 50, cy: 38, r: 19, s: 'accent', w: 5 },
      { k: 'path', d: 'M50 19 V57 M31 38 H69', s: 'accent', w: 5 },
      { k: 'circle', cx: 50, cy: 38, r: 7, s: 'ink', w: 1.6 },
      { k: 'circle', cx: 50, cy: 38, r: 2.4, f: 'ink' },
      ...[[50, 14], [26, 38], [74, 38]].map(([cx, cy]) => ({ k: 'circle', cx, cy, r: 5, f: 'accent' })),
      ...[[50, 14], [26, 38], [74, 38]].map(([cx, cy]) => ({ k: 'circle', cx, cy, r: 1.8, f: 'deep', c: 1 })),
      ...[[40, 28], [60, 28], [40, 48], [60, 48]].map(([cx, cy]) => ({ k: 'circle', cx, cy, r: 2.2, f: 'ink', o: 0.8 })),
    ],
  },
  // A papyrus tankwa on Lake Tana, an island monastery behind it.
  lake: {
    label: 'Tankwa on the lake',
    shapes: [
      { k: 'circle', cx: 72, cy: 26, r: 10, f: 'accent' },
      { k: 'path', d: 'M6 60 Q28 44 52 60 Z', f: 'ink', o: 0.4 },
      { k: 'rect', x: 25, y: 48, width: 8, height: 7, f: 'ink', o: 0.75 },
      { k: 'path', d: 'M24 48 Q29 41 34 48 Z', f: 'ink', o: 0.75 },
      { k: 'line', x1: 29, y1: 41, x2: 29, y2: 37, s: 'ink', w: 1, o: 0.75 },
      { k: 'path', d: 'M18 68 Q50 84 84 64 Q78 70 70 72 Q50 78 30 74 Q22 72 18 68 Z', f: 'accent' },
      { k: 'path', d: 'M26 71 Q50 79 74 70', s: 'deep', w: 1, o: 0.6 },
      { k: 'line', x1: 52, y1: 72, x2: 52, y2: 58, s: 'ink', w: 2.4 },
      { k: 'circle', cx: 52, cy: 55, r: 2.6, f: 'ink' },
      { k: 'line', x1: 44, y1: 50, x2: 62, y2: 86, s: 'ink', w: 1.4 },
      waves(84, 0.85),
      waves(91, 0.5),
    ],
  },
  // Tis Abay: twin curtains of water between dark cliffs, a rainbow in the spray.
  falls: {
    label: 'Waterfall',
    shapes: [
      { k: 'path', d: 'M6 28 H36 V92 H6 Z', f: 'deep' },
      { k: 'path', d: 'M64 28 H94 V92 H64 Z', f: 'deep' },
      { k: 'path', d: 'M6 28 Q20 24 36 28 M64 28 Q80 24 94 28', s: 'accent', w: 2 },
      { k: 'rect', x: 36, y: 28, width: 28, height: 52, f: 'ink', o: 0.9 },
      ...[40, 45, 50, 55, 60].map((x) => ({ k: 'path', d: `M${x} 30 Q${x + 1.5} 52 ${x} 78`, s: 'base2', w: 1.1, o: 0.55 })),
      { k: 'path', d: 'M18 78 A32 32 0 0 1 82 78', s: 'accent', w: 2.2, o: 0.8 },
      { k: 'path', d: 'M23 78 A27 27 0 0 1 77 78', s: 'ink', w: 1.2, o: 0.5 },
      { k: 'ellipse', cx: 50, cy: 82, rx: 26, ry: 6, f: 'ink', o: 0.5 },
      { k: 'ellipse', cx: 34, cy: 86, rx: 14, ry: 4, f: 'ink', o: 0.35 },
      { k: 'ellipse', cx: 68, cy: 87, rx: 15, ry: 4, f: 'ink', o: 0.35 },
    ],
  },
  // The Simien escarpment in three ranges, lammergeiers overhead.
  highlands: {
    label: 'Escarpment',
    shapes: [
      { k: 'circle', cx: 28, cy: 28, r: 8, f: 'accent' },
      { k: 'path', d: 'M4 62 L16 42 L25 52 L38 26 L51 44 L63 32 L77 48 L88 36 L96 46 V92 H4 Z', f: 'ink', o: 0.35 },
      { k: 'path', d: 'M4 74 L18 56 L30 64 L45 46 L58 61 L71 51 L85 63 L96 57 V92 H4 Z', f: 'accent' },
      { k: 'path', d: 'M45 46 L49 58 L44 66 M71 51 L73 60', s: 'deep', w: 1.2, o: 0.6 },
      { k: 'path', d: 'M4 84 L22 75 L40 83 L60 71 L80 81 L96 75 V92 H4 Z', f: 'deep' },
      { k: 'path', d: 'M62 20 q4 -3 8 0 q4 -3 8 0', s: 'ink', w: 1.4 },
      { k: 'path', d: 'M72 28 q3 -2 6 0 q3 -2 6 0', s: 'ink', w: 1.1, o: 0.8 },
    ],
  },
  // Giant lobelia on the Sanetti plateau.
  lobelia: {
    label: 'Giant lobelia',
    shapes: [
      { k: 'path', d: 'M4 80 Q50 70 96 80 V92 H4 Z', f: 'deep' },
      { k: 'path', d: 'M47 78 V30 Q50 12 53 30 V78 Z', f: 'accent' },
      ...range(9).map((i) => ({ k: 'line', x1: 47, y1: 30 + i * 5, x2: 53, y2: 32 + i * 5, s: 'deep', w: 0.9, o: 0.6 })),
      { k: 'path', d: 'M50 79 Q34 77 25 63 Q40 69 50 75 Z', f: 'ink', o: 0.95 },
      { k: 'path', d: 'M50 79 Q66 77 75 63 Q60 69 50 75 Z', f: 'ink', o: 0.95 },
      { k: 'path', d: 'M50 79 Q40 73 35 61 Q46 68 50 74 Z', f: 'ink', o: 0.7 },
      { k: 'path', d: 'M50 79 Q60 73 65 61 Q54 68 50 74 Z', f: 'ink', o: 0.7 },
      { k: 'path', d: 'M23 80 V52 Q25 42 27 52 V80 Z', f: 'accent', o: 0.6 },
      { k: 'path', d: 'M25 80 Q20 76 15 70 Q22 74 25 80 Z M25 80 Q30 76 35 70 Q28 74 25 80 Z', f: 'ink', o: 0.6 },
      { k: 'path', d: 'M64 46 H92 M58 54 H86', s: 'ink', w: 1, o: 0.35 },
    ],
  },
  // A sandstone tower in Gheralta with a church cut high into the face.
  cliff: {
    label: 'Cliff church',
    shapes: [
      { k: 'path', d: 'M68 92 L74 58 Q81 48 88 58 L94 92 Z', f: 'ink', o: 0.35 },
      { k: 'path', d: 'M26 92 L32 42 Q38 16 52 14 Q66 16 70 38 L76 92 Z', f: 'accent' },
      { k: 'path', d: 'M38 40 Q40 60 36 92 M62 34 Q64 56 66 92', s: 'deep', w: 1, o: 0.4 },
      { k: 'rect', x: 45, y: 28, width: 10, height: 9, rx: 1, f: 'deep', c: 1 },
      { k: 'path', d: 'M48 37 V32 Q50 30 52 32 V37 Z', f: 'accent' },
      { k: 'line', x1: 50, y1: 28, x2: 50, y2: 23, s: 'deep', w: 1.2 },
      { k: 'line', x1: 48, y1: 25, x2: 52, y2: 25, s: 'deep', w: 1.2 },
      { k: 'path', d: 'M50 37 L44 46 L54 54 L42 64 L56 74 L46 84 L52 92', s: 'ink', w: 1.2, o: 0.8 },
      { k: 'rect', x: 8, y: 90, width: 84, height: 3, rx: 1.5, f: 'ink' },
    ],
  },
  // A flat-topped acacia against a low sun.
  acacia: {
    label: 'Acacia',
    shapes: [
      { k: 'circle', cx: 52, cy: 56, r: 26, f: 'accent', o: 0.9 },
      { k: 'path', d: 'M4 80 Q50 74 96 80 V92 H4 Z', f: 'deep' },
      { k: 'path', d: 'M48 80 Q51 64 46 52 M49 66 Q57 58 64 52 M47 60 Q40 56 34 51', s: 'ink', w: 2.6 },
      { k: 'path', d: 'M20 50 Q48 36 82 47 Q54 54 20 50 Z', f: 'ink' },
      { k: 'path', d: 'M30 46 Q48 40 72 44', s: 'deep', w: 0.8, o: 0.5 },
      ...[14, 22, 76, 84].map((x) => ({ k: 'path', d: `M${x} 80 L${x + 1.5} 74 M${x + 3} 80 L${x + 3} 73`, s: 'ink', w: 1, o: 0.7 })),
    ],
  },
  // Erta Ale: a lava lake glowing in the crater, plumes rising.
  volcano: {
    label: 'Lava lake',
    shapes: [
      ...[[18, 18], [82, 14], [70, 30], [28, 34], [90, 40]].map(([cx, cy]) => ({ k: 'circle', cx, cy, r: 0.9, f: 'ink', o: 0.8 })),
      { k: 'circle', cx: 44, cy: 26, r: 8, f: 'ink', o: 0.18 },
      { k: 'circle', cx: 56, cy: 18, r: 10, f: 'ink', o: 0.14 },
      { k: 'circle', cx: 50, cy: 36, r: 7, f: 'ink', o: 0.22 },
      { k: 'path', d: 'M6 90 L36 52 H64 L94 90 Z', f: 'deep' },
      { k: 'path', d: 'M36 52 H64 L70 60 H30 Z', f: 'base2', o: 0.6 },
      { k: 'ellipse', cx: 50, cy: 52, rx: 14, ry: 4, f: 'accent' },
      { k: 'path', d: 'M42 54 Q38 66 30 74 Q26 80 20 90', s: 'accent', w: 2.2 },
      { k: 'path', d: 'M57 54 Q62 68 68 76 Q72 84 76 90', s: 'accent', w: 1.6, o: 0.85 },
      { k: 'path', d: 'M50 56 Q50 72 47 90', s: 'accent', w: 1.2, o: 0.6 },
    ],
  },
  // Dallol: salt polygons and sulphur domes.
  salt: {
    label: 'Salt flats',
    shapes: [
      { k: 'circle', cx: 76, cy: 22, r: 9, f: 'accent', o: 0.85 },
      { k: 'ellipse', cx: 30, cy: 46, rx: 16, ry: 9, f: 'accent', o: 0.9 },
      { k: 'ellipse', cx: 56, cy: 50, rx: 11, ry: 6, f: 'accent', o: 0.7 },
      { k: 'ellipse', cx: 30, cy: 44, rx: 8, ry: 3.5, f: 'base2', o: 0.8 },
      { k: 'path', d: 'M4 58 H96 V92 H4 Z', f: 'base2', o: 0.6 },
      ...[[16, 66], [34, 66], [52, 66], [70, 66], [88, 66], [25, 81], [43, 81], [61, 81], [79, 81]].map(([cx, cy]) => (
        { k: 'polygon', points: hexagon(cx, cy, 9), s: 'ink', w: 1.2, o: 0.7 }
      )),
    ],
  },
  // A jebena coffee pot and cini cups on a tray.
  jebena: {
    label: 'Jebena',
    shapes: [
      { k: 'path', d: 'M40 16 q-4 -5 0 -10 M47 18 q-4 -5 0 -10', s: 'ink', w: 1.3, o: 0.6 },
      { k: 'path', d: 'M28 62 Q16 48 33 36', s: 'accent', w: 4 },
      { k: 'path', d: 'M41 46 L39 22 H50 L48 46 Z', f: 'accent' },
      { k: 'circle', cx: 45, cy: 64, r: 20, f: 'accent' },
      { k: 'path', d: 'M60 56 Q75 48 79 34 L75 32 Q69 45 58 50 Z', f: 'accent' },
      { k: 'path', d: 'M30 66 Q45 74 60 66', s: 'deep', w: 1.4, o: 0.6 },
      { k: 'path', d: 'M33 58 Q45 64 57 58', s: 'deep', w: 1, o: 0.45 },
      { k: 'path', d: 'M68 80 H82 L80 88 H70 Z', f: 'ink' },
      { k: 'path', d: 'M84 80 H96 L94 88 H86 Z', f: 'ink', o: 0.8 },
      { k: 'rect', x: 10, y: 88, width: 86, height: 4, rx: 2, f: 'deep' },
    ],
  },
  // Konso: stone terraces on the hillside and a pair of waka figures.
  terraces: {
    label: 'Stone terraces',
    shapes: [
      { k: 'circle', cx: 74, cy: 22, r: 8, f: 'accent' },
      ...[[34, 'ink', 0.3], [46, 'accent', 0.95], [58, 'deep', 1], [70, 'accent', 0.8], [82, 'deep', 1]].map(([y, f, o]) => ({
        k: 'path', d: `M4 ${y + 12} Q30 ${y} 52 ${y + 4} Q76 ${y + 8} 96 ${y + 2} V92 H4 Z`, f, o,
      })),
      ...[[62, 0], [70, 1]].flatMap(([x, i]) => [
        { k: 'rect', x: x - 2.5, y: 34 + i * 3, width: 5, height: 13, rx: 1.5, f: 'ink' },
        { k: 'circle', cx: x, cy: 31 + i * 3, r: 3, f: 'ink' },
      ]),
    ],
  },
  // Adey abeba, the yellow Meskel daisy.
  adey: {
    label: 'Meskel daisy',
    shapes: [
      { k: 'path', d: 'M50 64 Q48 80 52 94', s: 'ink', w: 2.2, o: 0.8 },
      { k: 'path', d: 'M51 80 Q62 72 70 76 Q62 84 51 82 Z', f: 'ink', o: 0.7 },
      { k: 'path', d: 'M50 74 Q38 66 30 70 Q38 78 50 76 Z', f: 'ink', o: 0.55 },
      ...petals(14, 50, 40, 7, 30, 4.2),
      { k: 'circle', cx: 50, cy: 40, r: 9, f: 'deep', c: 1 },
      ...range(8).map((i) => {
        const a = (Math.PI * 2 * i) / 8;
        return { k: 'circle', cx: r1(50 + Math.cos(a) * 5), cy: r1(40 + Math.sin(a) * 5), r: 1.1, f: 'accent' };
      }),
    ],
  },
};

export const MOTIF_KEYS = Object.keys(MOTIFS);
export const PALETTE_KEYS = Object.keys(PALETTES);

export const paletteFor = (key) => PALETTES[key] || PALETTES.gold;
export const motifFor = (key) => MOTIFS[key] || MOTIFS.adey;
export const editionFor = (key) => EDITIONS[key] || EDITIONS.classic;

// ---------------------------------------------------------------------------
// Ethiopia, from Natural Earth 1:50m (public domain), projected
// equirectangularly at 9 degrees N onto a 300-wide grid.
// ---------------------------------------------------------------------------
export const ETHIOPIA = {
  width: 300,
  height: 233.9,
  path: 'M49.5 188.3L49.2 188.0L47.5 186.6L45.9 184.8L44.9 182.8L44.0 181.2L43.5 177.6L42.3 175.3L41.2 172.6L39.5 167.4L38.7 165.6L37.4 164.4L35.9 163.2L34.4 160.9L30.4 158.9L28.9 157.3L26.3 154.5L25.6 153.2L25.4 151.8L24.6 150.5L23.2 149.0L18.6 145.9L17.4 145.5L15.7 145.1L13.4 144.8L10.1 144.1L7.4 142.9L6.1 142.0L5.8 141.4L6.0 140.4L7.1 138.7L9.0 134.5L10.3 131.7L11.2 130.9L13.7 130.7L16.3 130.8L18.2 131.0L20.9 131.0L24.2 130.8L25.4 129.8L26.5 128.8L26.9 128.1L27.0 126.3L27.0 124.8L26.8 119.1L26.7 115.7L26.5 111.7L26.6 110.9L26.6 109.9L27.4 105.7L28.1 103.3L28.6 102.0L30.7 98.0L31.0 96.7L31.1 95.5L30.4 90.2L31.7 87.6L33.4 85.1L34.8 84.0L36.1 83.3L36.6 83.6L38.1 84.8L39.9 85.9L40.8 85.6L42.0 84.6L43.0 83.6L42.9 81.7L43.7 77.8L43.6 75.6L44.5 72.8L45.5 68.8L45.9 66.4L46.5 65.0L49.2 62.3L51.5 58.4L53.0 55.6L55.8 51.0L57.2 49.3L58.4 48.6L60.1 48.1L63.3 47.7L65.6 47.3L66.0 46.7L66.2 45.8L66.2 43.7L66.7 40.1L67.7 36.7L68.8 34.1L69.5 32.9L70.2 31.7L71.1 29.8L72.2 25.5L72.1 22.7L73.7 17.5L74.0 17.4L76.6 16.5L79.2 16.3L81.7 17.0L83.3 17.2L84.0 16.8L84.7 16.0L85.4 14.5L86.4 13.8L87.8 13.6L89.6 15.2L92.6 19.4L93.4 19.7L93.8 19.6L95.3 16.2L96.5 13.6L98.6 8.7L99.8 5.8L101.0 6.7L102.1 8.1L103.4 8.8L104.8 9.2L105.5 9.2L106.3 9.8L109.3 13.3L110.4 14.1L111.8 14.2L117.7 13.1L121.3 11.0L121.8 10.2L122.8 10.2L123.9 11.1L124.4 12.0L125.1 13.1L126.5 13.3L129.9 12.5L131.6 12.0L133.0 12.4L134.8 12.7L135.9 12.7L138.6 13.9L141.8 13.5L143.3 13.6L144.9 14.1L147.4 15.9L150.7 18.1L155.4 19.6L156.4 20.3L158.7 22.8L162.2 27.6L166.8 32.2L171.9 35.9L174.6 38.4L176.4 41.5L178.2 44.3L180.0 45.5L181.7 46.4L183.4 48.6L184.7 50.3L186.4 52.4L184.5 55.1L182.0 58.8L179.0 63.2L178.1 64.2L175.6 66.8L175.1 67.6L174.6 69.5L174.6 72.9L174.9 77.3L175.2 81.3L176.6 81.8L178.3 82.1L180.1 81.6L182.3 81.1L185.0 80.9L188.1 80.0L189.8 79.4L191.7 79.4L193.4 80.1L194.2 80.8L195.4 81.0L196.9 81.0L196.6 81.7L195.7 82.8L194.7 84.0L193.8 85.1L191.8 88.3L191.7 88.8L192.0 89.4L193.1 90.9L194.2 93.2L194.8 95.4L195.3 96.5L196.7 97.7L198.6 100.2L199.7 101.9L201.9 102.8L202.6 104.9L204.2 108.1L206.0 110.6L207.7 112.5L209.5 113.3L210.3 113.4L214.3 117.0L217.3 119.8L218.1 120.2L223.5 122.0L229.8 124.1L234.8 125.8L241.2 127.9L247.6 130.0L253.5 132.0L261.8 134.9L268.5 137.1L273.8 138.9L275.0 139.5L281.3 139.5L287.7 139.5L294.2 139.5L289.5 144.1L284.1 149.4L278.5 154.9L274.8 158.4L269.1 164.1L264.3 168.7L259.3 173.9L254.9 178.5L249.1 184.9L245.3 189.1L239.4 195.6L235.7 199.6L235.2 199.9L229.9 199.6L224.7 199.3L218.2 198.9L217.4 198.9L215.5 199.3L214.3 199.7L209.6 200.8L208.7 201.0L204.8 202.8L200.8 204.9L198.7 206.4L197.0 208.7L196.3 210.4L195.6 211.1L194.3 211.7L185.9 213.3L183.5 213.5L179.6 214.7L177.5 216.8L176.9 217.9L174.1 217.8L169.1 218.1L167.0 218.5L166.0 218.5L164.1 218.5L162.6 218.2L161.5 217.6L160.2 216.3L157.4 213.7L155.3 212.1L150.8 214.0L146.7 215.8L140.9 218.4L137.6 220.3L136.6 222.2L134.0 225.7L131.7 227.8L130.9 228.0L125.7 227.6L123.8 227.2L120.7 226.8L116.6 226.0L113.8 225.2L110.8 225.1L106.4 224.9L103.7 224.3L101.0 222.4L97.5 220.1L93.9 217.7L90.2 215.3L85.8 212.5L81.0 209.4L79.9 209.1L79.4 209.0L74.2 208.9L68.8 208.8L65.1 208.7L64.0 208.3L63.2 207.6L62.0 205.3L60.6 203.7L59.0 201.7L58.9 198.9L59.3 195.9L59.7 194.9L59.5 193.9L59.5 192.5L58.7 191.2L53.3 189.8L52.5 189.9L51.6 190.4L50.6 190.8L49.8 190.4L49.4 189.9L49.4 189.0L49.5 188.3Z',
};
const MAP = { minLng: 32.698926, maxLat: 15.152295, cos: 0.9876883405951378, k: 19.49635710368708 };

// Map position of a { lat, lng } location, or null when it isn't one.
export function projectToEthiopia(location) {
  const lat = Number(location?.lat);
  const lng = Number(location?.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const x = (lng - MAP.minLng) * MAP.cos * MAP.k;
  const y = (MAP.maxLat - lat) * MAP.k;
  if (x < 0 || y < 0 || x > ETHIOPIA.width || y > ETHIOPIA.height) return null;
  return { x: r1(x), y: r1(y) };
}

// Stable small rotation for a stamp, so the page looks hand-stamped but does
// not reshuffle between renders.
export function stampTilt(key) {
  let h = 0;
  for (const ch of String(key || '')) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return (Math.abs(h) % 17) - 8;
}

// Diamonds for a woven tibeb band along the top or bottom of a card.
export function tibebBand(width, y, size = 6) {
  const count = Math.max(1, Math.floor(width / size));
  const step = width / count;
  return range(count).map((i) => {
    const cx = r1(step * i + step / 2);
    const h = size / 2;
    return { points: `${cx},${r1(y - h)} ${r1(cx + h)},${y} ${cx},${r1(y + h)} ${r1(cx - h)},${y}`, alt: i % 2 === 1 };
  });
}

// ---------------------------------------------------------------------------
// SVG markup (web, Mini App, PDF). React Native draws the same shapes with
// react-native-svg in src/components/passport/PassportArt.js.
// ---------------------------------------------------------------------------
const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const GEOMETRY = {
  path: ['d'], rect: ['x', 'y', 'width', 'height', 'rx'], circle: ['cx', 'cy', 'r'],
  ellipse: ['cx', 'cy', 'rx', 'ry'], line: ['x1', 'y1', 'x2', 'y2'], polygon: ['points'],
};

export function shapeAttributes(shape, palette) {
  const attrs = {};
  for (const key of GEOMETRY[shape.k] || []) if (shape[key] !== undefined) attrs[key] = shape[key];
  attrs.fill = shape.f ? palette[shape.f] : 'none';
  if (shape.s) {
    attrs.stroke = palette[shape.s];
    attrs['stroke-width'] = shape.w || 1;
    attrs['stroke-linecap'] = 'round';
    attrs['stroke-linejoin'] = 'round';
  }
  if (shape.o !== undefined && shape.o !== 1) attrs.opacity = shape.o;
  return attrs;
}

export function shapeMarkup(shape, palette) {
  const attrs = shapeAttributes(shape, palette);
  return `<${shape.k} ${Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ')}/>`;
}

export function motifMarkup(motifKey, paletteKey, { size = 100, title } = {}) {
  const palette = paletteFor(paletteKey);
  const body = motifFor(motifKey).shapes.map((s) => shapeMarkup(s, palette)).join('');
  const label = title ? `<title>${esc(title)}</title>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" role="img">${label}${body}</svg>`;
}

// A whole collectible card front (5:7) as SVG markup.
export function cardMarkup(card, { width = 250 } = {}) {
  const palette = paletteFor(card.palette);
  const edition = editionFor(card.edition);
  const height = Math.round(width * 1.4);
  const compact = width < 140;
  const u = width / 250; // layout unit: everything scales with the card
  const id = `g${String(card.id || card.stamp_key || 'card').replace(/[^a-z0-9]/gi, '').slice(0, 12)}`;
  const inset = r1(18 * u);
  const band = (y) => tibebBand(width - inset * 2, r1(y), Math.max(4, 7 * u)).map((d) => (
    `<polygon points="${d.points}" transform="translate(${inset} 0)" fill="${d.alt ? palette.accent : palette.ink}" opacity="${d.alt ? 0.9 : 0.55}"/>`
  )).join('');
  const motif = motifFor(card.motif).shapes.map((s) => shapeMarkup(s, palette)).join('');
  const motifSize = width * (compact ? 0.7 : 0.62);
  const motifTop = height * (compact ? 0.14 : 0.18);
  const serial = card.serial_number ? `No. ${String(card.serial_number).padStart(4, '0')}` : '';
  const year = card.travelled_on ? new Date(card.travelled_on).getFullYear() : '';
  const border = edition.foil || palette.ink;
  const titleLines = compact ? [] : cardTitleLines(card.title);
  const titleY = height * (titleLines.length > 1 ? 0.7 : 0.74);
  const small = (y, text, anchor, x) => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${anchor}" font-family="Manrope, Arial, sans-serif" font-size="${r1(Math.max(6, 10 * u))}" font-weight="700" letter-spacing="${r1(1.6 * u)}" fill="${palette.ink}" opacity="0.75">${esc(text)}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${palette.base2}"/><stop offset="1" stop-color="${palette.base}"/></linearGradient></defs>
<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="${r1(18 * u)}" fill="url(#${id})"/>
<rect x="${r1(8 * u)}" y="${r1(8 * u)}" width="${r1(width - 16 * u)}" height="${r1(height - 16 * u)}" rx="${r1(13 * u)}" fill="none" stroke="${border}" stroke-width="${edition.foil ? 2 : 1}" opacity="${edition.foil ? 0.95 : 0.4}"/>
${band(30 * u)}${band(height - 30 * u)}
${compact ? '' : small(56 * u, edition.label.toUpperCase(), 'start', 22 * u) + small(56 * u, serial, 'end', width - 22 * u)}
<circle cx="${width / 2}" cy="${r1(motifTop + motifSize / 2)}" r="${r1(motifSize * 0.5)}" fill="${palette.ink}" opacity="0.07"/>
<g transform="translate(${r1((width - motifSize) / 2)} ${r1(motifTop)}) scale(${(motifSize / 100).toFixed(3)})">${motif}</g>
${titleLines.map((line, i) => `<text x="${width / 2}" y="${r1(titleY + i * width * 0.075)}" text-anchor="middle" font-family="Manrope, Arial, sans-serif" font-size="${r1(width * cardTitleScale(card.title))}" font-weight="800" fill="${palette.ink}">${esc(line)}</text>`).join('')}
${!compact && card.native_name ? `<text x="${width / 2}" y="${r1(titleY + (titleLines.length - 1) * width * 0.075 + width * 0.085)}" text-anchor="middle" font-family="'Noto Sans Ethiopic', 'Abyssinica SIL', sans-serif" font-size="${r1(width * 0.056)}" fill="${palette.accent}">${esc(card.native_name)}</text>` : ''}
${compact ? '' : `<text x="${width / 2}" y="${r1(height - 46 * u)}" text-anchor="middle" font-family="Manrope, Arial, sans-serif" font-size="${r1(Math.max(6, 9 * u))}" letter-spacing="${r1(1.5 * u)}" fill="${palette.ink}" opacity="0.7">${esc(`TANKUA PASSPORT${year ? ` · ${year}` : ''}`)}</text>`}
</svg>`;
}

// Card titles shrink as they get longer; past 18 characters they wrap onto a
// second line, and past two lines they end in an ellipsis.
export function cardTitleScale(title) {
  const n = String(title || '').length;
  if (n <= 12) return 0.088;
  if (n <= 18) return 0.072;
  return 0.06;
}

export function cardTitleLines(title, max = 22) {
  const words = String(title || '').trim().split(/\s+/).filter(Boolean);
  const lines = [''];
  for (const word of words) {
    const line = lines[lines.length - 1];
    if (!line) lines[lines.length - 1] = word;
    else if (`${line} ${word}`.length <= max) lines[lines.length - 1] = `${line} ${word}`;
    else lines.push(word);
  }
  if (lines.length <= 2) return lines.map((l) => (l.length > max ? `${l.slice(0, max - 1)}…` : l));
  const second = lines.slice(1).join(' ');
  return [lines[0].length > max ? `${lines[0].slice(0, max - 1)}…` : lines[0], `${second.slice(0, max - 1).trim()}…`];
}

// Everything a round stamp needs, shared by the SVG markup below and the
// react-native-svg stamp. Stamps print in one ink: the motif's light parts
// take the ink, its shadows are cut out to the paper.
export function stampLayout(stamp) {
  const base = paletteFor(stamp.palette);
  const ink = base.stamp;
  const raw = String(stamp.title || '').toUpperCase();
  const title = raw.length > 20 ? `${raw.slice(0, 19).trim()}…` : raw;
  return {
    ink,
    tilt: stampTilt(stamp.stamp_key),
    title,
    titleSize: title.length <= 12 ? 8.5 : title.length <= 17 ? 7.2 : 5.8,
    footer: `TANKUA · ${stamp.first_visit ? formatStampDate(stamp.first_visit) : ''}`.trim(),
    // Clockwise over the top for the title; left to right under the bottom
    // for the date, so both read upright.
    topArc: 'M17 60 A43 43 0 0 1 103 60',
    bottomArc: 'M12.5 60 A47.5 47.5 0 0 0 107.5 60',
    palette: { ...base, stamp: ink, paper: PAPER.page },
  };
}

// A motif shape as it prints in a one-ink stamp: light parts take the ink,
// cut-outs and detail lines go back to paper, dark grounds become a tint.
export function stampShape(shape) {
  const fill = !shape.f ? undefined
    : shape.f === 'deep' ? (shape.c ? 'paper' : 'stamp')
      : shape.f === 'base' || shape.f === 'base2' ? 'paper' : 'stamp';
  const stroke = !shape.s ? undefined
    : ['deep', 'base', 'base2'].includes(shape.s) ? 'paper' : 'stamp';
  const tint = shape.f === 'deep' && !shape.c ? 0.35 : 1;
  return { ...shape, f: fill, s: stroke, o: (shape.o ?? 1) * tint };
}

// A round passport stamp as SVG markup.
export function stampMarkup(stamp, { size = 120 } = {}) {
  const layout = stampLayout(stamp);
  const id = `s${String(stamp.stamp_key || 'stamp').replace(/[^a-z0-9]/gi, '').slice(0, 14)}`;
  const motif = motifFor(stamp.motif).shapes.map((s) => shapeMarkup(stampShape(s), layout.palette)).join('');
  const ink = layout.ink;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="${size}" height="${size}">
<defs><path id="${id}t" d="${layout.topArc}"/><path id="${id}b" d="${layout.bottomArc}"/></defs>
<g transform="rotate(${layout.tilt} 60 60)" opacity="0.9">
<circle cx="60" cy="60" r="57" fill="none" stroke="${ink}" stroke-width="2.4"/>
<circle cx="60" cy="60" r="53.5" fill="none" stroke="${ink}" stroke-width="0.8"/>
<circle cx="60" cy="60" r="36" fill="none" stroke="${ink}" stroke-width="1.2"/>
<circle cx="60" cy="60" r="33" fill="none" stroke="${ink}" stroke-width="0.6" stroke-dasharray="1.5 2"/>
<text font-family="Manrope, Arial, sans-serif" font-size="${layout.titleSize}" font-weight="800" letter-spacing="1.4" fill="${ink}"><textPath href="#${id}t" startOffset="50%" text-anchor="middle">${esc(layout.title)}</textPath></text>
<text font-family="Manrope, Arial, sans-serif" font-size="6.6" font-weight="700" letter-spacing="1.3" fill="${ink}"><textPath href="#${id}b" startOffset="50%" text-anchor="middle">${esc(layout.footer)}</textPath></text>
<circle cx="14.5" cy="60" r="1.4" fill="${ink}"/><circle cx="105.5" cy="60" r="1.4" fill="${ink}"/>
<g transform="translate(34 34) scale(0.52)">${motif}</g>
</g></svg>`;
}

export function formatStampDate(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  return `${String(d.getDate()).padStart(2, '0')} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

// The Ethiopia map with a pin per stamp as SVG markup.
export function mapMarkup(stamps, { width = 300, land = '#ebe0c6', line = '#b8a77d', pin = '#c0392b' } = {}) {
  const pins = (stamps || []).map((s) => ({ s, at: projectToEthiopia(s.location) })).filter((p) => p.at);
  const dots = pins.map(({ s, at }) => (
    `<g><circle cx="${at.x}" cy="${at.y}" r="7" fill="${paletteFor(s.palette).stamp}" opacity="0.18"/><circle cx="${at.x}" cy="${at.y}" r="3.4" fill="${paletteFor(s.palette).stamp || pin}" stroke="#fffaf0" stroke-width="1.2"/></g>`
  )).join('');
  const height = r1((width / ETHIOPIA.width) * ETHIOPIA.height);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ETHIOPIA.width} ${ETHIOPIA.height}" width="${width}" height="${height}"><path d="${ETHIOPIA.path}" fill="${land}" stroke="${line}" stroke-width="1.2" stroke-linejoin="round"/>${dots}</svg>`;
}

// Fine wavy lines in the manner of banknote guilloche, for passport covers and
// the holder page. Returns SVG path data strings.
export function guillochePaths(width, height, { lines = 14, waves = 5, amplitude = 0.08 } = {}) {
  return range(lines).map((i) => {
    const phase = (i / lines) * Math.PI * 2;
    const steps = 48;
    const points = range(steps + 1).map((s) => {
      const t = s / steps;
      const x = t * width;
      const y = height / 2 + Math.sin(t * Math.PI * 2 * waves + phase) * height * amplitude * (1 + 0.6 * Math.sin(phase + t * Math.PI));
      return `${r1(x)} ${r1(y)}`;
    });
    return `M${points.join(' L')}`;
  });
}

// The passport's gold seal: a ring of ticks around a Meskel daisy.
// The Tankua paper-boat logo (assets/favicon.png), traced on its 1024px grid.
// `hull` is filled with the mark colour; `folds` are stroked in the background
// colour, the way the logo's dark fold lines cut through the yellow.
export const TANKUA_BOAT = {
  hull: 'M68 565L465 437L580 260L662 377L917 292L808 553L790 575L668 660L630 672L272 750L245 745Z',
  folds: [
    'M150 572L708 574',
    'M584 318L606 560',
    'M412 546L580 276L748 498L742 522L712 568',
    'M752 500L868 350',
  ],
  foldWidth: 16,
};

// Seal placement of the boat inside the 120-unit emblem.
export const EMBLEM_BOAT = { x: 19.4, y: 20.3, scale: 0.0825 };

export function boatMarkup(color = COVER.gold, background = COVER.leather) {
  const folds = TANKUA_BOAT.folds
    .map((d) => `<path d="${d}" fill="none" stroke="${background}" stroke-width="${TANKUA_BOAT.foldWidth}" stroke-linecap="round" stroke-linejoin="round"/>`)
    .join('');
  return `<path d="${TANKUA_BOAT.hull}" fill="${color}"/>${folds}`;
}

export function emblemMarkup(size = 120, color = COVER.gold, background = COVER.leather) {
  const ticks = range(24).map((i) => {
    const a = (Math.PI * 2 * i) / 24;
    return `<line x1="${r1(60 + Math.cos(a) * 41)}" y1="${r1(60 + Math.sin(a) * 41)}" x2="${r1(60 + Math.cos(a) * 46)}" y2="${r1(60 + Math.sin(a) * 46)}" stroke="${color}" stroke-width="1"/>`;
  }).join('');
  const { x, y, scale } = EMBLEM_BOAT;
  return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="56" fill="none" stroke="${color}" stroke-width="1.6"/><circle cx="60" cy="60" r="50" fill="none" stroke="${color}" stroke-width="0.6" stroke-dasharray="1.5 2.5"/>${ticks}<g transform="translate(${x} ${y}) scale(${scale})">${boatMarkup(color, background)}</g></svg>`;
}
