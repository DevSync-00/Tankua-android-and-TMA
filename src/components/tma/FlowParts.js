import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TMA } from '../../config/tmaTokens';
import TText from './Text';

const C = TMA.colors;

// Mini App `.flow-info`: a small bordered note with an icon.
export function InfoNote({ title, children, icon = 'information-circle-outline', style }) {
  return (
    <View style={[styles.info, style]}>
      <Ionicons name={icon} size={16} color={C.muted} />
      <TText style={styles.infoText}>
        {title ? <TText style={styles.infoTitle}>{`${title} `}</TText> : null}
        {children}
      </TText>
    </View>
  );
}

// Mini App `.flow-empty`: dashed empty state.
export function EmptyState({ icon = 'calendar-outline', title, message, children, style }) {
  return (
    <View style={[styles.empty, style]}>
      <Ionicons name={icon} size={30} color={C.muted} />
      {title ? <TText variant="h3" style={styles.emptyTitle}>{title}</TText> : null}
      {message ? <TText style={styles.emptyText}>{message}</TText> : null}
      {children}
    </View>
  );
}

// Mini App `.counter`: minus / value / plus.
export function Counter({ value, min = 1, max, onChange, unit, disabled }) {
  const canDec = !disabled && value > min;
  const canInc = !disabled && (max == null || value < max);
  return (
    <View style={styles.counter}>
      <Pressable onPress={() => canDec && onChange(value - 1)} disabled={!canDec} style={[styles.counterBtn, !canDec && styles.counterOff]} accessibilityRole="button" accessibilityLabel="Fewer">
        <Ionicons name="remove" size={20} color={C.navy} />
      </Pressable>
      <View style={styles.counterValue}>
        <TText style={styles.counterNumber} accessibilityLiveRegion="polite">{value}</TText>
        {unit ? <TText style={styles.counterUnit}>{unit}</TText> : null}
      </View>
      <Pressable onPress={() => canInc && onChange(value + 1)} disabled={!canInc} style={[styles.counterBtn, !canInc && styles.counterOff]} accessibilityRole="button" accessibilityLabel="More">
        <Ionicons name="add" size={20} color={C.navy} />
      </Pressable>
    </View>
  );
}

// Mini App `.booking-context-summary`: what is being booked, shown above steps 2–5.
export function BookingContextSummary({ destinationName, when, detail }) {
  return (
    <View style={styles.summary}>
      <TText style={styles.summaryTitle} numberOfLines={1}>{destinationName}</TText>
      {when ? <TText style={styles.summaryLine} numberOfLines={1}>{when}</TText> : null}
      {detail ? <TText style={styles.summaryLine} numberOfLines={1}>{detail}</TText> : null}
    </View>
  );
}

// Thin gold progress bar (Mini App `.interest-progress-bar`).
export function ProgressBar({ value }) {
  return (
    <View style={styles.bar}>
      <View style={[styles.barFill, { width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  info: { flexDirection: 'row', alignItems: 'flex-start', gap: 9, marginTop: 16, padding: 12, borderWidth: 1, borderColor: '#eee9df', borderRadius: 14, backgroundColor: C.white },
  infoText: { flex: 1, fontSize: 11, lineHeight: 16, color: C.muted },
  infoTitle: { fontFamily: TMA.fonts.headingHeavy, fontSize: 11, color: C.navy },
  empty: { alignItems: 'center', gap: 6, paddingVertical: 34, paddingHorizontal: 20, borderWidth: 1, borderStyle: 'dashed', borderColor: '#d8d3c8', borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.65)' },
  emptyTitle: { marginTop: 6, textAlign: 'center' },
  emptyText: { color: C.muted, textAlign: 'center', fontSize: 13 },
  counter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, paddingHorizontal: 12, borderWidth: 1.5, borderColor: '#eee9df', borderRadius: 18, backgroundColor: C.white },
  counterBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: C.paper, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  counterOff: { opacity: 0.35 },
  counterValue: { alignItems: 'center' },
  counterNumber: { fontFamily: TMA.fonts.headingHeavy, fontSize: 30, color: C.navy },
  counterUnit: { fontSize: 12, color: C.muted },
  summary: { marginHorizontal: 18, marginTop: 14, padding: 12, borderRadius: 14, backgroundColor: C.white, borderWidth: 1, borderColor: '#eee9df', gap: 2 },
  summaryTitle: { fontFamily: TMA.fonts.headingHeavy, fontSize: 14, color: C.navy },
  summaryLine: { fontSize: 12, color: C.muted },
  bar: { height: 8, borderRadius: 999, backgroundColor: C.line, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 999, backgroundColor: C.gold },
});
