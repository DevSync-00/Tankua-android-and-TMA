import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { TText, TMA } from './tma';
import usePassport from '../passport/usePassport';
import { TANKUA_BOAT } from '../passport/art';

const C = TMA.colors;

// A one-line reminder of the Travel Passport on Home, with the same counts as Profile.
export default function PassportNudge({ onPress, style }) {
  const { passport, loading } = usePassport();
  if (loading || !passport) return null;
  const stamps = passport.stamps?.length || 0;
  const title = stamps ? `${stamps} ${stamps === 1 ? 'stamp' : 'stamps'} in your passport` : 'Your passport is ready for its first stamp';
  const subtitle = stamps ? 'See where you have been' : 'Every trip you take adds a card';
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed, style]} accessibilityRole="button" accessibilityLabel={`Travel passport. ${title}`}>
      <View style={styles.seal}>
        <Svg width={22} height={22} viewBox="0 0 1024 1024"><Path d={TANKUA_BOAT.hull} fill={C.gold} /></Svg>
      </View>
      <View style={styles.body}>
        <TText style={styles.title} numberOfLines={1}>{title}</TText>
        <TText style={styles.subtitle} numberOfLines={1}>{subtitle}</TText>
      </View>
      <Ionicons name="chevron-forward" size={16} color={C.navInactive} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, paddingRight: 14, borderRadius: 16, borderCurve: 'continuous', backgroundColor: C.white, ...TMA.shadow.soft },
  pressed: { opacity: 0.88, transform: [{ scale: 0.99 }] },
  seal: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, minWidth: 0 },
  title: { fontFamily: TMA.fonts.headingBold, fontSize: 15, lineHeight: 20, color: C.navy },
  subtitle: { fontSize: 13, lineHeight: 17, color: C.muted },
});
