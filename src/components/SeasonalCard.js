import React from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path, G } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { TText, TMA } from './tma';
import { TANKUA_BOAT } from '../passport/art';
import { useFeedback } from '../contexts/FeedbackContext';

const C = TMA.colors;

// Home's seasonal card: a light white card with gold accents. `moment` comes from
// utils/seasonalMoment, which returns null outside a season, so nothing renders then.
export default function SeasonalCard({ moment, style }) {
  const { showToast } = useFeedback();
  if (!moment) return null;

  const open = async () => {
    try {
      await Linking.openURL(moment.url);
    } catch {
      showToast({ type: 'error', title: 'Could not open the guide', message: 'Try again in a moment.' });
    }
  };

  return (
    <Pressable
      onPress={open}
      style={({ pressed }) => [styles.card, pressed && styles.pressed, style]}
      accessibilityRole="link"
      accessibilityLabel={`${moment.title}. ${moment.eyebrow}`}
      accessibilityHint="Opens the Tankua guide in your browser"
    >
      <View style={styles.accent} />
      <View style={styles.boat} pointerEvents="none">
        <Svg width="100%" height="100%" viewBox="0 0 1024 1024">
          <G opacity={0.07}><Path d={TANKUA_BOAT.hull} fill={C.goldDark} /></G>
        </Svg>
      </View>
      <TText style={styles.eyebrow} numberOfLines={1}>{moment.eyebrow}</TText>
      <TText style={styles.title} numberOfLines={2}>{moment.title}</TText>
      <TText style={styles.body} numberOfLines={3}>{moment.body}</TText>
      <View style={styles.cta}>
        <TText style={styles.ctaText}>Read the guide</TText>
        <Ionicons name="arrow-forward" size={15} color={C.goldDark} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { padding: 18, paddingLeft: 22, borderRadius: 20, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: C.white, ...TMA.shadow.soft },
  pressed: { opacity: 0.92, transform: [{ scale: 0.99 }] },
  // A thin gold edge marks it as seasonal without a heavy background.
  accent: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 5, backgroundColor: C.gold },
  boat: { position: 'absolute', right: -40, bottom: -50, width: 200, height: 200 },
  eyebrow: { fontFamily: TMA.fonts.headingHeavy, fontSize: 11, lineHeight: 14, letterSpacing: 1.1, textTransform: 'uppercase', color: C.goldDark },
  title: { fontFamily: TMA.fonts.headingHeavy, fontSize: 20, lineHeight: 25, letterSpacing: -0.3, color: C.navy, marginTop: 6 },
  body: { fontFamily: TMA.fonts.body, fontSize: 14, lineHeight: 20, color: C.muted, marginTop: 6, maxWidth: '90%' },
  cta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14 },
  ctaText: { fontFamily: TMA.fonts.headingBold, fontSize: 14, lineHeight: 18, color: C.goldDark },
});
