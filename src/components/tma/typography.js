// Maps a text style's fontWeight onto the Mini App fonts (DM Sans body, Manrope bold).
// Custom fonts are registered per weight, so fontWeight is dropped once a family is chosen.
// Keep this module free of imports so Node tests can load it directly.

const BODY = { 400: 'DMSans_400Regular', 500: 'DMSans_500Medium', 600: 'DMSans_600SemiBold' };
const BOLD = { 700: 'Manrope_700Bold', 800: 'Manrope_800ExtraBold' };

function weightNumber(weight) {
  if (weight == null || weight === 'normal') return 400;
  if (weight === 'bold') return 700;
  const n = Number(weight);
  return Number.isFinite(n) ? n : 400;
}

export function tmaFontStyle(style) {
  if (!style || typeof style !== 'object') return style;
  const isText = style.fontSize != null || style.fontWeight != null;
  if (!isText || style.fontFamily) return style;
  const n = weightNumber(style.fontWeight);
  const family = n >= 800 ? BOLD[800] : n >= 700 ? BOLD[700] : n >= 600 ? BODY[600] : n >= 500 ? BODY[500] : BODY[400];
  const { fontWeight, ...rest } = style;
  return { ...rest, fontFamily: family };
}

export function tmaFontStyles(styles) {
  const out = {};
  for (const key of Object.keys(styles)) out[key] = tmaFontStyle(styles[key]);
  return out;
}
