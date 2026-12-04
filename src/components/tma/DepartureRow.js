import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { TMA } from '../../config/tmaTokens';
import TText from './Text';
import PlaceFallback from './PlaceFallback';
import { PLACEHOLDER_URLS } from '../../services/database';
import { hasOwnPhoto } from '../../utils/destinationDisplay';
import { formatTripPrice } from '../../utils/tripCurrency';

const C = TMA.colors;

// One bookable departure: place, date and price. Used on Home and the empty Trips tab.
export default function DepartureRow({ trip, onPress }) {
  const dest = trip.destinations || {};
  const photo = hasOwnPhoto(dest, PLACEHOLDER_URLS);
  const when = trip.departure_date ? new Date(trip.departure_date) : null;
  const date = when ? when.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }) : null;
  const seats = Number(trip.available_seats);
  const fewSeats = Number.isFinite(seats) && seats > 0 && seats <= 5;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={[dest.name || trip.title, date, trip.price > 0 ? formatTripPrice(trip.price, trip.currency) : null].filter(Boolean).join(', ')}
    >
      <View style={styles.thumb}>
        {photo ? <Image source={{ uri: dest.images[0] }} style={StyleSheet.absoluteFill} /> : <PlaceFallback category={dest.category} iconSize={16} />}
      </View>
      <View style={styles.body}>
        <TText style={styles.name} numberOfLines={1}>{dest.name || trip.title || 'Trip'}</TText>
        <TText style={styles.meta} numberOfLines={1}>
          {[date, fewSeats ? `${seats} ${seats === 1 ? 'seat' : 'seats'} left` : null].filter(Boolean).join(' · ')}
        </TText>
      </View>
      {trip.price > 0 ? <TText style={styles.price}>{formatTripPrice(trip.price, trip.currency)}</TText> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, paddingRight: 14, backgroundColor: C.white, borderRadius: TMA.radius.card, borderCurve: 'continuous', ...TMA.shadow.soft },
  pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
  thumb: { width: 52, height: 52, borderRadius: 12, overflow: 'hidden', backgroundColor: '#f7e9c8' },
  body: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontFamily: TMA.fonts.headingBold, fontSize: 15, lineHeight: 20, color: C.navy },
  meta: { fontSize: 13, lineHeight: 17, color: C.muted },
  price: { fontFamily: TMA.fonts.headingHeavy, fontSize: 13, lineHeight: 17, color: C.goldDark },
});
