import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TText, PlaceFallback, TMA } from './tma';
import { bookingWhen } from '../utils/bookingWhen';
import { countdownLabel } from '../utils/bookingStatus';
import { isBookingValid } from '../services/bookingService';

const C = TMA.colors;

// Top of Home when the traveller has a trip coming up: where, when, pickup, and the
// one action they most likely need (ticket, or finishing payment).
export default function NextTripCard({ booking, destination, onTicket, onPay, onOpenTrips, style }) {
  if (!booking) return null;
  const name = booking.destination_name || destination?.name || 'Your trip';
  const when = bookingWhen(booking);
  const countdown = when ? countdownLabel(when.date.getTime()) : null;
  const dateText = when
    ? when.date.toLocaleString('en-US', when.hasTime
      ? { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }
      : { weekday: 'short', month: 'short', day: 'numeric' })
    : null;
  const station = booking.pickup_station || booking.pickupStation || {};
  const pickup = station.pickup_address || station.name || null;
  const paid = booking.payment_status === 'paid';
  const payable = !paid && isBookingValid(booking);
  const action = paid
    ? { label: 'Ticket', icon: 'qr-code-outline', onPress: () => onTicket(booking) }
    : payable
      ? { label: 'Pay now', icon: 'card-outline', onPress: () => onPay(booking) }
      : { label: 'Details', icon: 'chevron-forward', onPress: onOpenTrips };
  const photo = destination?.images?.[0];

  return (
    <View style={[styles.card, style]}>
      <Pressable style={styles.main} onPress={action.onPress} accessibilityRole="button" accessibilityLabel={[`Next trip: ${name}`, countdown, dateText].filter(Boolean).join(', ')}>
        <View style={styles.thumb}>
          {photo ? <Image source={{ uri: photo }} style={StyleSheet.absoluteFill} /> : <PlaceFallback category={destination?.category} iconSize={16} />}
        </View>
        <View style={styles.body}>
          <View style={styles.topLine}>
            <TText style={styles.eyebrow}>Your next trip</TText>
            {countdown ? <TText style={styles.countdown}>{countdown}</TText> : null}
          </View>
          <TText style={styles.name} numberOfLines={1}>{name}</TText>
          {dateText ? <Line icon="calendar-outline" text={dateText} /> : null}
          {pickup ? <Line icon="location-outline" text={pickup} /> : null}
          {!paid ? <TText style={styles.unpaid}>{payable ? 'Payment pending' : 'Not paid yet'}</TText> : null}
        </View>
      </Pressable>
      <Pressable onPress={action.onPress} style={({ pressed }) => [styles.action, paid && styles.actionPaid, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel={action.label}>
        <Ionicons name={action.icon} size={16} color={paid ? C.white : C.navy} />
        <TText style={[styles.actionText, paid && styles.actionTextPaid]}>{action.label}</TText>
      </Pressable>
    </View>
  );
}

const Line = ({ icon, text }) => (
  <View style={styles.line}>
    <Ionicons name={icon} size={13} color={C.muted} />
    <TText style={styles.lineText} numberOfLines={1}>{text}</TText>
  </View>
);

const styles = StyleSheet.create({
  card: { padding: 14, gap: 12, borderRadius: 20, borderCurve: 'continuous', backgroundColor: C.white, ...TMA.shadow.soft },
  main: { flexDirection: 'row', gap: 12 },
  thumb: { width: 64, height: 64, borderRadius: 14, overflow: 'hidden', backgroundColor: '#f7e9c8' },
  body: { flex: 1, minWidth: 0, gap: 3 },
  topLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  eyebrow: { fontFamily: TMA.fonts.headingHeavy, fontSize: 11, lineHeight: 14, letterSpacing: 1, textTransform: 'uppercase', color: C.muted },
  countdown: { fontFamily: TMA.fonts.headingBold, fontSize: 12, lineHeight: 16, color: C.goldDark, backgroundColor: 'rgba(255,184,0,0.14)', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, overflow: 'hidden' },
  name: { fontFamily: TMA.fonts.headingHeavy, fontSize: 17, lineHeight: 22, color: C.navy },
  line: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  lineText: { flex: 1, fontSize: 13, lineHeight: 17, color: C.muted },
  unpaid: { fontFamily: TMA.fonts.bodySemi, fontSize: 12, lineHeight: 16, color: C.goldDark, marginTop: 2 },
  action: { height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 12, borderCurve: 'continuous', backgroundColor: 'rgba(255,184,0,0.16)' },
  actionPaid: { backgroundColor: C.navy },
  actionText: { fontFamily: TMA.fonts.headingBold, fontSize: 14, lineHeight: 18, color: C.navy },
  actionTextPaid: { color: C.white },
  pressed: { opacity: 0.85 },
});
