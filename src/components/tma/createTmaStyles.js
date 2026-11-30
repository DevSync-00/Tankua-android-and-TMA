import { StyleSheet } from 'react-native';
import { tmaFontStyles } from './typography';

// Drop-in for StyleSheet.create that puts every text style on the Mini App fonts.
export default function createTmaStyles(styles) {
  return StyleSheet.create(tmaFontStyles(styles));
}
