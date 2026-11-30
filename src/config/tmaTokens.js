// Design tokens mirrored from the Telegram Mini App (telegram-mini-app/app/globals.css).
// tests/mobile/tmaTokens.test.mjs fails if the palette drifts from the Mini App.
// Keep this module free of imports so Node tests can load it directly.

export const TMA = {
  colors: {
    gold: '#ffb800',
    goldDark: '#d99000',
    navy: '#0a1a2f',
    coral: '#ff6b6b',
    paper: '#fffaf0',
    white: '#ffffff',
    muted: '#77808e',
    line: '#e9e6df',
    green: '#20a46b',
    blue: '#1687bd',
    navInactive: '#9aa1aa',
    canvas: '#e9e7e2',
  },
  radius: {
    chip: 12,
    choice: 16,
    button: 16,
    buttonSmall: 10,
    card: 18,
    ticket: 22,
    nav: 25,
    hero: 26,
  },
  // RN shadow equivalents of the Mini App box-shadows.
  shadow: {
    soft: { shadowColor: '#0a1a2f', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.05, shadowRadius: 11, elevation: 2 },
    card: { shadowColor: '#0a1a2f', shadowOffset: { width: 0, height: 14 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 6 },
    hero: { shadowColor: '#0a1a2f', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.16, shadowRadius: 15, elevation: 8 },
    button: { shadowColor: '#0a1a2f', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.18, shadowRadius: 12, elevation: 6 },
    nav: { shadowColor: '#0a1a2f', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.15, shadowRadius: 17, elevation: 12 },
  },
  // Font family names registered by App.js (expo-google-fonts).
  fonts: {
    body: 'DMSans_400Regular',
    bodyMedium: 'DMSans_500Medium',
    bodySemi: 'DMSans_600SemiBold',
    bodyBold: 'DMSans_700Bold',
    heading: 'Manrope_600SemiBold',
    headingMedium: 'Manrope_500Medium',
    headingBold: 'Manrope_700Bold',
    headingHeavy: 'Manrope_800ExtraBold',
  },
  layout: {
    pagePadding: 18,
    pageBottom: 115,
  },
};
