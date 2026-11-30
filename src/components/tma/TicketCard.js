import React, { forwardRef } from 'react';
import { View, ImageBackground, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { TMA } from '../../config/tmaTokens';
import TText from './Text';
import { imageSource } from './imageSource';

const C = TMA.colors;

// Mini App `.ticket-card`: brand strip, destination photo header, then info rows and children (QR, actions).
// rows: [[{ label, value, mono? }, { label, value }], ...] — two cells per row like `.ticket-info-row`.
const TicketCard = forwardRef(function TicketCard({ brand = 'TANKUA', status, destination, image, subtitle, rows = [], children, style }, ref) {
  const source = imageSource(image ?? destination);
  return (
    <View ref={ref} collapsable={false} style={[styles.card, style]}>
      <View style={styles.top}>
        <TText style={styles.brand}>{brand}</TText>
        {status ? <TText style={styles.status} numberOfLines={1}>{status}</TText> : null}
      </View>
      <ImageBackground source={source || undefined} style={styles.destination}>
        <LinearGradient colors={['rgba(10,26,47,0.05)', 'rgba(10,26,47,0.8)']} style={StyleSheet.absoluteFill} />
        <View>
          <TText style={styles.destinationName} numberOfLines={2}>{destination?.name || destination}</TText>
          {subtitle ? <TText style={styles.destinationSub} numberOfLines={1}>{subtitle}</TText> : null}
        </View>
      </ImageBackground>
      <View style={styles.info}>
        {rows.map((row, i) => (
          <View key={i} style={[styles.row, i === rows.length - 1 && styles.rowLast]}>
            {row.map((cell, j) => (
              <View key={j} style={[styles.cell, j === 0 && styles.cellWide]}>
                <TText style={styles.label}>{cell.label}</TText>
                <TText style={[styles.value, cell.mono && styles.mono]} numberOfLines={cell.mono ? 1 : 3}>{cell.value}</TText>
              </View>
            ))}
          </View>
        ))}
        {children}
      </View>
    </View>
  );
});

export default TicketCard;

const styles = StyleSheet.create({
  card: {
    width: '100%',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(15,35,55,0.1)',
    borderRadius: TMA.radius.ticket,
    backgroundColor: C.white,
    ...TMA.shadow.card,
  },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 9, height: 60, paddingHorizontal: 18, backgroundColor: C.paper },
  brand: { fontFamily: TMA.fonts.headingHeavy, fontSize: 15, letterSpacing: 2, color: C.navy },
  status: {
    fontFamily: TMA.fonts.headingHeavy,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: C.green,
    backgroundColor: 'rgba(32,164,107,0.1)',
    borderRadius: 8,
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  destination: { minHeight: 190, justifyContent: 'flex-end', padding: 20, backgroundColor: '#203143' },
  destinationName: { fontFamily: TMA.fonts.headingHeavy, fontSize: 24, lineHeight: 28, color: C.white, letterSpacing: -0.4 },
  destinationSub: { fontFamily: TMA.fonts.bodyMedium, fontSize: 13, color: 'rgba(255,255,255,0.88)', marginTop: 4 },
  info: { padding: 20 },
  row: { flexDirection: 'row', gap: 18, paddingVertical: 15, borderBottomWidth: 1, borderStyle: 'dashed', borderBottomColor: 'rgba(15,35,55,0.15)' },
  rowLast: { borderBottomWidth: 0 },
  cell: { flex: 1, minWidth: 0, gap: 5 },
  cellWide: { flex: 1.45 },
  label: { fontFamily: TMA.fonts.headingBold, fontSize: 10, letterSpacing: 1, textTransform: 'uppercase', color: '#74808c' },
  value: { fontFamily: TMA.fonts.headingHeavy, fontSize: 15, lineHeight: 20, color: C.navy },
  mono: { fontFamily: 'monospace', fontSize: 11 },
});
