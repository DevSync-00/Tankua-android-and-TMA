import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TText, PlaceFallback, TMA } from '../tma';
import { useBooking } from '../../contexts/BookingContext';
import { getInstantCachedDestinations } from '../../services/destinationCache';

const C = TMA.colors;

// What's being booked, shown at the top of steps 2-5 so travellers never lose track:
// the place, the departure, and the operator.
export default function TripStrip({ style }) {
  const { currentBooking } = useBooking();
  const destination = currentBooking.destination;
  const trip = currentBooking.trip;
  if (!destination && !trip) return null;

  // The cached copy has stock photos filtered out; fall back to what the booking carries.
  const cached = getInstantCachedDestinations().find((d) => d.id === destination?.id);
  const photo = (cached || destination)?.images?.[0];
  const departure = trip?.departure_date || currentBooking.date;
  const when = departure && Number.isFinite(Date.parse(departure))
    ? new Date(departure).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
    : null;
  const operator = trip?.providers?.name || currentBooking.provider?.name;

  return (
    <View style={[styles.strip, style]} accessible accessibilityLabel={['Booking', destination?.name, when, operator].filter(Boolean).join(', ')}>
      <View style={styles.thumb}>
        {photo ? <Image source={{ uri: photo }} style={StyleSheet.absoluteFill} /> : <PlaceFallback category={destination?.category} iconSize={14} />}
      </View>
      <View style={styles.body}>
        <TText style={styles.name} numberOfLines={1}>{destination?.name || 'Your trip'}</TText>
        {when ? (
          <View style={styles.line}>
            <Ionicons name="calendar-outline" size={12} color={C.muted} />
            <TText style={styles.meta} numberOfLines={1}>{when}</TText>
          </View>
        ) : null}
        {operator ? <TText style={styles.meta} numberOfLines={1}>with {operator}</TText> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, marginTop: 4, marginBottom: 6, borderRadius: 16, borderCurve: 'continuous', backgroundColor: C.white, ...TMA.shadow.soft },
  thumb: { width: 48, height: 48, borderRadius: 12, overflow: 'hidden', backgroundColor: '#f7e9c8' },
  body: { flex: 1, minWidth: 0, gap: 1 },
  name: { fontFamily: TMA.fonts.headingBold, fontSize: 15, lineHeight: 20, color: C.navy },
  line: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  meta: { fontSize: 12, lineHeight: 16, color: C.muted, flexShrink: 1 },
});
