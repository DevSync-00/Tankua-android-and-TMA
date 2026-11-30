// The app renders once the Mini App fonts are loaded, or with the system font
// if loading failed, so a font error can never leave the splash screen up.
export function fontsReady(loaded, error) {
  return Boolean(loaded || error);
}
