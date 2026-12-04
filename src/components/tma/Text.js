import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { TMA } from '../../config/tmaTokens';

const F = TMA.fonts;
const C = TMA.colors;

// Typography matching the Mini App: DM Sans for body text, Manrope for headings.
const variants = StyleSheet.create({
  body: { fontFamily: F.body, fontSize: 14, lineHeight: 20, color: C.navy },
  bodyStrong: { fontFamily: F.headingBold, fontSize: 14, lineHeight: 20, color: C.navy },
  caption: { fontFamily: F.body, fontSize: 12, lineHeight: 17, color: C.muted },
  eyebrow: { fontFamily: F.headingHeavy, fontSize: 11, letterSpacing: 1.2, textTransform: 'uppercase', color: C.muted },
  h1: { fontFamily: F.headingHeavy, fontSize: 28, lineHeight: 33, letterSpacing: -0.6, color: C.navy },
  h2: { fontFamily: F.headingHeavy, fontSize: 21, lineHeight: 26, letterSpacing: -0.3, color: C.navy },
  h3: { fontFamily: F.headingBold, fontSize: 16, lineHeight: 21, color: C.navy },
  price: { fontFamily: F.headingHeavy, fontSize: 15, color: C.navy },
});

export default function TText({ variant = 'body', style, children, maxFontSizeMultiplier = 1.25, ...rest }) {
  return (
    <Text style={[variants[variant] || variants.body, style]} maxFontSizeMultiplier={maxFontSizeMultiplier} {...rest}>
      {children}
    </Text>
  );
}

export { variants as textVariants };
