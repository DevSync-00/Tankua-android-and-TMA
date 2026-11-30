import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, G, Line, Path } from 'react-native-svg';
import { TText, TMA } from '../tma';
import { COVER, EMBLEM_BOAT, TANKUA_BOAT, guillochePaths } from '../../passport/art';

// The cover seal: the Tankua paper boat inside a gold ring.
export function PassportEmblem({ size = 96, color = COVER.gold, background = COVER.leather }) {
  const ticks = useMemo(() => Array.from({ length: 24 }, (_, i) => {
    const a = (Math.PI * 2 * i) / 24;
    return { x1: 60 + Math.cos(a) * 41, y1: 60 + Math.sin(a) * 41, x2: 60 + Math.cos(a) * 46, y2: 60 + Math.sin(a) * 46 };
  }), []);
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" accessibilityLabel="Tankua">
      <Circle cx={60} cy={60} r={56} fill="none" stroke={color} strokeWidth={1.6} />
      <Circle cx={60} cy={60} r={50} fill="none" stroke={color} strokeWidth={0.6} strokeDasharray="1.5 2.5" />
      {ticks.map((t, i) => <Line key={i} {...t} stroke={color} strokeWidth={1} />)}
      <G x={EMBLEM_BOAT.x} y={EMBLEM_BOAT.y} scale={EMBLEM_BOAT.scale}>
        <Path d={TANKUA_BOAT.hull} fill={color} />
        {TANKUA_BOAT.folds.map((d) => (
          <Path key={d} d={d} fill="none" stroke={background} strokeWidth={TANKUA_BOAT.foldWidth} strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </G>
    </Svg>
  );
}

// The passport's leather cover. `compact` is the slim banner used on Profile.
export default function PassportCover({ width, height, name, subtitle, compact = false, children }) {
  const lines = useMemo(() => guillochePaths(300, 100, { lines: 16, waves: compact ? 3 : 4, amplitude: 0.2 }), [compact]);
  return (
    <View style={[styles.cover, { width, height, borderRadius: compact ? 20 : 16 }]}>
      <LinearGradient colors={['#1b3556', COVER.leather, COVER.leatherDeep]} locations={[0, 0.55, 1]} start={{ x: 0.2, y: 0 }} end={{ x: 0.9, y: 1 }} style={StyleSheet.absoluteFill} />
      <Svg width={width} height={compact ? height : height * 0.34} viewBox="0 0 300 100" preserveAspectRatio="none"
        style={[styles.guilloche, compact ? { top: 0 } : { top: height * 0.4 }]}>
        {lines.map((d, i) => <Path key={i} d={d} fill="none" stroke={COVER.goldSoft} strokeWidth={0.5} opacity={compact ? 0.22 : 0.35} />)}
      </Svg>
      <View pointerEvents="none" style={[styles.frame, compact && styles.frameCompact]} />
      {!compact ? <View pointerEvents="none" style={styles.frameInner} /> : null}
      {compact ? (
        <View style={styles.compactRow}>
          <PassportEmblem size={height - 36} />
          <View style={styles.compactText}>
            <TText style={styles.compactKind}>TRAVEL PASSPORT</TText>
            <TText style={styles.compactTitle} numberOfLines={1}>{name}</TText>
            {subtitle ? <TText style={styles.compactSub} numberOfLines={1}>{subtitle}</TText> : null}
          </View>
          {children}
        </View>
      ) : (
        <View style={styles.full}>
          <PassportEmblem size={Math.min(96, width * 0.28)} />
          <TText style={styles.brand}>TANKUA</TText>
          <TText style={styles.kind} numberOfLines={1} adjustsFontSizeToFit>Travel Passport</TText>
          <TText style={styles.native}>የጉዞ ፓስፖርት</TText>
          {children ? <View style={styles.fullChildren}>{children}</View> : null}
          {name ? <TText style={styles.holder} numberOfLines={1}>{name.toUpperCase()}</TText> : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { overflow: 'hidden', backgroundColor: COVER.leather },
  guilloche: { position: 'absolute', left: 0 },
  frame: { position: 'absolute', top: 10, left: 10, right: 10, bottom: 10, borderWidth: 1.2, borderColor: COVER.goldSoft, borderRadius: 10 },
  frameCompact: { top: 7, left: 7, right: 7, bottom: 7, borderRadius: 14, borderWidth: 0.8, opacity: 0.7 },
  frameInner: { position: 'absolute', top: 14, left: 14, right: 14, bottom: 14, borderWidth: 0.5, borderColor: COVER.goldSoft, borderRadius: 8 },
  full: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28, paddingVertical: 24 },
  fullChildren: { marginTop: 14 },
  brand: { marginTop: 12, fontFamily: TMA.fonts.headingHeavy, fontSize: 13, lineHeight: 16, letterSpacing: 8, color: COVER.gold },
  kind: { marginTop: 2, fontFamily: TMA.fonts.headingBold, fontSize: 26, lineHeight: 33, color: COVER.gold, letterSpacing: 0.5 },
  native: { marginTop: 2, fontSize: 15, lineHeight: 19, color: COVER.gold, opacity: 0.9 },
  holder: { marginTop: 12, fontFamily: TMA.fonts.headingBold, fontSize: 10, lineHeight: 13, letterSpacing: 3, color: COVER.gold, opacity: 0.85 },
  compactRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 18 },
  compactText: { flex: 1, minWidth: 0 },
  compactKind: { fontFamily: TMA.fonts.headingHeavy, fontSize: 9, lineHeight: 11, letterSpacing: 2.4, color: COVER.goldSoft },
  compactTitle: { marginTop: 2, fontFamily: TMA.fonts.headingHeavy, fontSize: 17, lineHeight: 21, color: COVER.gold },
  compactSub: { marginTop: 2, fontFamily: TMA.fonts.bodyMedium, fontSize: 11, lineHeight: 14, color: '#c9b78a' },
});
