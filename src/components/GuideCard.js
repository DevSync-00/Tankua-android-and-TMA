import React from 'react';
import { ImageBackground, Linking, Pressable, StyleSheet, View } from 'react-native';
import { TText, PlaceFallback, TMA } from './tma';

const C = TMA.colors;

// A guide from tankua.co in Home's Guides row; opens the full guide in the browser.
export default function GuideCard({ guide, width = 220, onError }) {
  const open = () => Linking.openURL(guide.url).catch(() => onError?.());
  return (
    <Pressable
      onPress={open}
      style={({ pressed }) => [styles.card, { width }, pressed && styles.pressed]}
      accessibilityRole="link"
      accessibilityLabel={guide.title}
      accessibilityHint="Opens the guide in your browser"
    >
      <ImageBackground source={guide.image ? { uri: guide.image } : undefined} style={styles.image}>
        {guide.image ? null : <PlaceFallback iconSize={18} />}
      </ImageBackground>
      <View style={styles.body}>
        {guide.category ? <TText style={styles.category} numberOfLines={1}>{guide.category}</TText> : null}
        <TText style={styles.title} numberOfLines={2}>{guide.title}</TText>
        {guide.readingMinutes ? <TText style={styles.meta}>{guide.readingMinutes} min read</TText> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: TMA.radius.card, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: C.white, ...TMA.shadow.soft },
  pressed: { opacity: 0.92, transform: [{ scale: 0.98 }] },
  image: { height: 112, backgroundColor: '#f7e9c8' },
  body: { padding: 12, gap: 3 },
  category: { fontFamily: TMA.fonts.headingBold, fontSize: 11, lineHeight: 14, color: C.goldDark },
  title: { fontFamily: TMA.fonts.headingBold, fontSize: 15, lineHeight: 20, color: C.navy, minHeight: 40 },
  meta: { fontSize: 12, lineHeight: 16, color: C.muted },
});
