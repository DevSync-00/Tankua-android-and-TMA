import React, { forwardRef, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, G, Polygon, Rect } from 'react-native-svg';
import { TText, TMA } from '../tma';
import { editionFor, paletteFor, tibebBand, PAPER } from '../../passport/art';
import { cardDateRange, formatDay, formatSerial } from '../../passport/model';
import { MotifShapes } from './PassportArt';

const RATIO = 1.4;

function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => sub?.remove?.();
  }, []);
  return reduce;
}

// A slow band of light that crosses legendary cards.
function Shimmer({ width, height }) {
  const reduce = useReduceMotion();
  const x = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduce) return undefined;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(x, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.delay(2600),
      Animated.timing(x, { toValue: 0, duration: 0, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [reduce, x]);
  if (reduce) return null;
  const translateX = x.interpolate({ inputRange: [0, 1], outputRange: [-width, width * 1.2] });
  return (
    <Animated.View pointerEvents="none" style={[styles.shimmer, { width: width * 0.5, height: height * 1.4, top: -height * 0.2, transform: [{ translateX }, { rotate: '18deg' }] }]}>
      <LinearGradient colors={['rgba(255,240,200,0)', 'rgba(255,240,200,0.28)', 'rgba(255,240,200,0)']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

// The face of a collectible card. Exported for the share image.
export function CardFront({ card, width, locked = false }) {
  const palette = paletteFor(card.palette);
  const edition = editionFor(card.edition);
  const height = Math.round(width * RATIO);
  const motifSize = width * 0.62;
  const motifTop = height * 0.17;
  const small = width < 140;
  const band = (y) => tibebBand(width - 36, y, small ? 5 : 7).map((d, i) => (
    <Polygon key={`${y}-${i}`} points={d.points} fill={d.alt ? palette.accent : palette.ink} opacity={d.alt ? 0.9 : 0.55} />
  ));
  const year = card.travelled_on ? new Date(card.travelled_on).getFullYear() : null;

  return (
    <View style={[styles.face, { width, height, borderRadius: small ? 12 : 18 }]}>
      <LinearGradient colors={[palette.base2, palette.base]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Rect x={small ? 5 : 8} y={small ? 5 : 8} width={width - (small ? 10 : 16)} height={height - (small ? 10 : 16)} rx={small ? 8 : 13}
          fill="none" stroke={edition.foil || palette.ink} strokeWidth={edition.foil ? 2 : 1} opacity={edition.foil ? 0.95 : 0.4} />
        <G x={18}>{band(small ? 18 : 30)}{band(height - (small ? 18 : 30))}</G>
        <Circle cx={width / 2} cy={motifTop + motifSize / 2} r={motifSize * 0.5} fill={palette.ink} opacity={0.07} />
        <G x={(width - motifSize) / 2} y={motifTop} scale={motifSize / 100}>
          <MotifShapes motif={card.motif} palette={palette} />
        </G>
      </Svg>
      {!small ? (
        <View style={styles.topRow}>
          <TText style={[styles.edition, { color: palette.ink }]}>{edition.label.toUpperCase()}</TText>
          <TText style={[styles.edition, { color: palette.ink }]}>{formatSerial(card.serial_number)}</TText>
        </View>
      ) : null}
      {/* Small cards (collection thumbnails) carry no text: the label beneath names the place. */}
      {!small ? (
        <View style={[styles.titleBlock, { top: height * 0.62, bottom: 40, paddingHorizontal: 18 }]}>
          <TText style={[styles.title, { color: palette.ink, fontSize: width * 0.085, lineHeight: Math.round(width * 0.1) }]}
            numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.6}>
            {card.title}
          </TText>
          {card.native_name ? (
            <TText style={[styles.native, { color: palette.accent, fontSize: width * 0.054, lineHeight: Math.round(width * 0.075) }]} numberOfLines={1}>
              {card.native_name}
            </TText>
          ) : null}
        </View>
      ) : null}
      {!small ? (
        <TText style={[styles.footer, { color: palette.ink, bottom: 38 }]}>{`TANKUA PASSPORT${year ? ` · ${year}` : ''}`}</TText>
      ) : null}
      {card.edition === 'legendary' && !locked ? <Shimmer width={width} height={height} /> : null}
      {locked ? <View style={styles.locked} /> : null}
    </View>
  );
}

function CardBack({ card, width }) {
  const palette = paletteFor(card.palette);
  const height = Math.round(width * RATIO);
  const rows = [
    ['Travelled', cardDateRange(card) || '—'],
    ['Place', [card.destination_name, card.city].filter(Boolean).join(', ') || card.title],
    ['Region', card.region || '—'],
    ['With', card.provider_name || '—'],
    ['Card', `${formatSerial(card.serial_number)} · ${editionFor(card.edition).label}`],
    ['Issued', formatDay(card.issued_at) || '—'],
  ];
  return (
    <View style={[styles.face, styles.back, { width, height, borderColor: palette.base }]}>
      <TText style={[styles.backEyebrow, { color: palette.stamp }]}>TANKUA TRAVEL PASSPORT</TText>
      <TText style={styles.backTitle} numberOfLines={2}>{card.title}</TText>
      <View style={styles.backRule} />
      {rows.map(([label, value]) => (
        <View key={label} style={styles.backRow}>
          <TText style={styles.backLabel}>{label}</TText>
          <TText style={styles.backValue} numberOfLines={2}>{value}</TText>
        </View>
      ))}
      <TText style={styles.backNote}>
        {card.verification === 'attendance_verified'
          ? 'Attendance verified by your trip provider.'
          : 'Issued when your provider completed the trip and your paid booking was closed.'}
      </TText>
    </View>
  );
}

// A collectible card. With `flippable`, tapping turns it over to its details.
const PassportCard = forwardRef(({ card, width = 220, flippable = false, onPress, locked = false, style }, ref) => {
  const turn = useRef(new Animated.Value(0)).current;
  const [flipped, setFlipped] = useState(false);
  const height = Math.round(width * RATIO);

  const flip = () => {
    const next = !flipped;
    setFlipped(next);
    Animated.spring(turn, { toValue: next ? 1 : 0, friction: 8, tension: 40, useNativeDriver: true }).start();
  };

  const front = turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const back = turn.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });
  const press = flippable ? flip : onPress;
  const label = `${card.title} card${card.native_name ? `, ${card.native_name}` : ''}${locked ? ', not collected yet' : ''}`;

  return (
    <Pressable
      ref={ref}
      collapsable={false}
      onPress={press}
      disabled={!press}
      accessibilityRole={press ? 'button' : 'image'}
      accessibilityLabel={label}
      accessibilityHint={flippable ? (flipped ? 'Shows the front of the card' : 'Turns the card over to show its details') : undefined}
      style={[{ width, height }, styles.shadow, style]}
    >
      <Animated.View style={[styles.side, { transform: [{ perspective: 1200 }, { rotateY: front }] }]}>
        <CardFront card={card} width={width} locked={locked} />
      </Animated.View>
      {flippable ? (
        <Animated.View style={[styles.side, styles.sideBack, { transform: [{ perspective: 1200 }, { rotateY: back }] }]}>
          <CardBack card={card} width={width} />
        </Animated.View>
      ) : null}
    </Pressable>
  );
});

export default PassportCard;

const styles = StyleSheet.create({
  shadow: { borderRadius: 18, shadowColor: '#1f160b', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.28, shadowRadius: 16, elevation: 8 },
  side: { ...StyleSheet.absoluteFillObject, backfaceVisibility: 'hidden' },
  sideBack: { backfaceVisibility: 'hidden' },
  face: { overflow: 'hidden' },
  topRow: { position: 'absolute', top: 44, left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between' },
  edition: { fontFamily: TMA.fonts.headingBold, fontSize: 9, lineHeight: 11, letterSpacing: 1.6, opacity: 0.8 },
  titleBlock: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  title: { fontFamily: TMA.fonts.headingHeavy, textAlign: 'center', letterSpacing: -0.3 },
  native: { marginTop: 2, textAlign: 'center' },
  footer: { position: 'absolute', left: 0, right: 0, textAlign: 'center', fontFamily: TMA.fonts.headingBold, fontSize: 8, lineHeight: 10, letterSpacing: 1.6, opacity: 0.7 },
  shimmer: { position: 'absolute', left: 0 },
  locked: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(247,240,223,0.72)' },
  back: { backgroundColor: PAPER.page, borderWidth: 6, borderRadius: 18, padding: 18 },
  backEyebrow: { fontFamily: TMA.fonts.headingHeavy, fontSize: 8, lineHeight: 10, letterSpacing: 2 },
  backTitle: { fontFamily: TMA.fonts.headingHeavy, fontSize: 20, lineHeight: 25, color: PAPER.ink, marginTop: 6 },
  backRule: { height: 1, backgroundColor: PAPER.line, marginVertical: 10 },
  backRow: { flexDirection: 'row', gap: 10, paddingVertical: 4 },
  backLabel: { width: 66, fontFamily: TMA.fonts.headingBold, fontSize: 9, lineHeight: 11, letterSpacing: 1, color: PAPER.muted, textTransform: 'uppercase', paddingTop: 2 },
  backValue: { flex: 1, fontFamily: TMA.fonts.bodyMedium, fontSize: 12, lineHeight: 15, color: PAPER.ink },
  backNote: { marginTop: 'auto', fontSize: 9.5, lineHeight: 13, color: PAPER.muted },
});
