import React, { useState, useCallback } from 'react';
import { View, StyleSheet, Pressable, Image, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { Page, TText, Button, EmptyState, SectionHead, PlaceFallback, TMA, imageSource } from '../components/tma';
import { getInstantCachedDestinations } from '../services/destinationCache';
import { useBooking } from '../contexts/BookingContext';
import { useAuth } from '../contexts/AuthContext';
import { useFeedback } from '../contexts/FeedbackContext';
import { releaseUnpaidBooking, getTrips, PLACEHOLDER_URLS } from '../services/database';
import { hasOwnPhoto } from '../utils/destinationDisplay';
import { verifyPendingChangePayments } from '../services/payment';
import { isBookingValid } from '../services/bookingService';
import Loader from '../components/Loader';
import { formatTripPrice } from '../utils/tripCurrency';

// ─── Constants ────────────────────────────────────────────────────────────────

const TABS = [
  { key: 'upcoming',  label: 'Upcoming',  icon: 'time-outline' },
  { key: 'completed', label: 'Past', icon: 'checkmark-circle-outline' },
  { key: 'cancelled', label: 'Cancelled', icon: 'close-circle-outline' },
];

function bookingEndTime(booking) {
  const trip = booking.trip;
  const departure = Date.parse(trip?.departure_date);
  const revised = Date.parse(trip?.revised_end_at);
  const returning = Date.parse(trip?.return_date);
  if (Number.isFinite(revised)) return revised;
  if (returning > departure) return returning;
  if (Number.isFinite(departure)) return departure + (trip?.duration_minutes || 0) * 60000;
  return Date.parse(booking.date ? booking.date + 'T23:59:59+03:00' : '');
}

function bookingTab(booking) {
  if (booking.status === 'cancelled' || booking.trip?.status === 'cancelled') return 'cancelled';
  if (booking.status === 'completed' || bookingEndTime(booking) <= Date.now()) return 'completed';
  return 'upcoming';
}

const statusFor = (item, tab, payable, awaitingActivation) => {
  const paid = item.payment_status === 'paid';
  const openRefund = (item.refunds || []).some((refund) => ['pending', 'approved', 'processing'].includes(refund.status));
  if (tab === 'cancelled') {
    const label = item.payment_status === 'refunded' ? 'Refunded'
      : openRefund ? 'Refund pending'
        : paid && item.cancelled_at ? 'Cancelled · no refund'
          : paid && (item.expired_at || item.trip?.closeout_reason === 'did_not_run') ? 'Refund review'
            : item.expired_at ? 'Reservation expired' : 'Cancelled';
    return { label, color: C.coral };
  }
  if (tab === 'completed') {
    if (item.status === 'completed') return { label: 'Trip completed', color: C.muted };
    return { label: paid ? 'Awaiting provider confirmation' : 'Payment under review', color: C.goldDark };
  }
  if (paid) return { label: 'Paid · confirmed', color: C.green };
  if (awaitingActivation) return { label: 'Reserved · awaiting trip activation', color: C.goldDark };
  if (payable) return { label: 'Payment pending', color: C.goldDark };
  return { label: 'Payment unavailable', color: C.muted };
};

const BookingCard = ({ item, image, onViewTicket, onPay, onRelease, onChange, releasing }) => {
  const destinationName = item.destination_name || item.church_name || 'Unknown destination';
  const pickupStation = item.pickup_station || item.pickupStation || {};
  const stationName = pickupStation.pickup_address || pickupStation.name || 'Pickup point';
  const seats = item.seats || 1;
  const totalPrice = Number(item.total_price || item.totalPrice || 0);
  const unpaid = item.payment_status === 'pending';
  const pendingPayment = unpaid && (item.status || 'confirmed') === 'confirmed';
  const awaitingActivation = pendingPayment && item.trip?.status === 'upcoming' && Date.parse(item.trip.departure_date) > Date.now();
  const payable = isBookingValid(item);
  const tab = bookingTab(item);
  const status = statusFor(item, tab, payable, awaitingActivation);
  const paid = item.payment_status === 'paid';
  const action = payable ? onPay : paid ? onViewTicket : null;
  const actionLabel = payable ? 'Complete payment' : paid ? (tab === 'upcoming' ? 'View ticket' : 'View receipt') : null;
  const departure = item.trip?.departure_date || item.date;
  const when = departure
    ? new Date(departure).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
    : '';

  return (
    <View style={styles.card}>
      <Pressable style={styles.cardMain} onPress={action ? () => action(item) : undefined} disabled={!action} accessibilityRole="button" accessibilityLabel={`${destinationName}, ${status.label}`}>
        {image ? (
          <Image source={image} style={styles.cardImage} />
        ) : (
          <View style={[styles.cardImage, styles.cardImageEmpty]}><Ionicons name="bus" size={26} color={C.goldDark} /></View>
        )}
        <View style={styles.cardBody}>
          <TText style={[styles.status, { color: status.color }]} numberOfLines={1}>{status.label}</TText>
          <TText style={styles.cardTitle} numberOfLines={1}>{destinationName}</TText>
          {item.trip?.revised_end_at && tab === 'upcoming' ? (
            <Line icon="time-outline" text={`Revised end ${new Date(item.trip.revised_end_at).toLocaleString('en-GB', { timeZone: 'Africa/Addis_Ababa', dateStyle: 'medium', timeStyle: 'short' })} EAT`} />
          ) : null}
          {when ? <Line icon="calendar-outline" text={when} /> : null}
          <Line icon="location-outline" text={stationName} />
          <View style={styles.cardFoot}>
            <TText style={styles.seats}>{seats} {seats === 1 ? 'seat' : 'seats'}</TText>
            {totalPrice > 0 ? <TText style={styles.price}>{formatTripPrice(totalPrice, item.currency)}</TText> : null}
          </View>
        </View>
      </Pressable>
      {actionLabel || (pendingPayment && tab === 'upcoming') ? (
        <View style={styles.actions}>
          {actionLabel ? (
            <Pressable style={[styles.actionBtn, styles.actionPrimary]} onPress={() => action(item)} accessibilityRole="button">
              <Ionicons name={payable ? 'card-outline' : 'qr-code-outline'} size={14} color={C.white} />
              <TText style={styles.actionPrimaryText}>{actionLabel}</TText>
            </Pressable>
          ) : null}
          {pendingPayment && tab === 'upcoming' && onChange ? (
            <Pressable style={styles.actionBtn} onPress={() => onChange(item)} disabled={releasing} accessibilityRole="button" accessibilityLabel={`Change booking for ${destinationName}`}>
              <TText style={styles.actionText}>Change</TText>
            </Pressable>
          ) : null}
          {pendingPayment && tab === 'upcoming' && onRelease ? (
            <Pressable style={styles.actionBtn} onPress={() => onRelease(item)} disabled={releasing} accessibilityRole="button" accessibilityLabel={`Release ${seats} ${seats === 1 ? 'seat' : 'seats'} for ${destinationName}`}>
              <TText style={[styles.actionText, styles.actionDanger]}>{releasing ? 'Releasing…' : 'Release seats'}</TText>
            </Pressable>
          ) : null}
        </View>
      ) : null}
      {awaitingActivation ? <TText style={styles.note}>Payment opens when the trip is active.</TText> : null}
    </View>
  );
};

function Line({ icon, text }) {
  return (
    <View style={styles.line}>
      <Ionicons name={icon} size={12} color={C.goldDark} />
      <TText style={styles.lineText} numberOfLines={1}>{text}</TText>
    </View>
  );
}

const EMPTY = {
  upcoming: { icon: 'calendar-outline', title: 'No upcoming trips', sub: 'Book a trip and your ticket will show up here.' },
  completed: { icon: 'checkmark-done-circle-outline', title: 'No past trips', sub: 'Trips you have finished will appear here.' },
  cancelled: { icon: 'close-circle-outline', title: 'No cancelled trips', sub: "You don't have any cancelled bookings." },
};

// A departure someone could book now, shown when they have no trips of their own.
const DepartureRow = ({ trip, onPress }) => {
  const dest = trip.destinations || {};
  const photo = hasOwnPhoto(dest, PLACEHOLDER_URLS);
  const when = trip.departure_date ? new Date(trip.departure_date) : null;
  const date = when ? when.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }) : null;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.departure, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel={[dest.name, date].filter(Boolean).join(', ')}>
      <View style={styles.departureThumb}>
        {photo ? <Image source={{ uri: dest.images[0] }} style={StyleSheet.absoluteFill} /> : <PlaceFallback category={dest.category} iconSize={16} />}
      </View>
      <View style={styles.departureBody}>
        <TText style={styles.departureName} numberOfLines={1}>{dest.name || trip.title || 'Trip'}</TText>
        {date ? <TText style={styles.departureDate} numberOfLines={1}>{date}</TText> : null}
      </View>
      {trip.price > 0 ? <TText style={styles.departurePrice}>{formatTripPrice(trip.price, trip.currency)}</TText> : null}
    </Pressable>
  );
};

const TripsScreen = ({ navigation }) => {
  const { getUserBookings } = useBooking();
  const { user } = useAuth();
  const userId = user?.id;

  const [activeTab, setActiveTab] = useState('upcoming');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [releasingId, setReleasingId] = useState(null);
  const [departures, setDepartures] = useState([]);
  const { showToast, confirm } = useFeedback();

  // Best effort: an empty Upcoming tab offers the next few departures instead of a blank page.
  const loadDepartures = useCallback(() => {
    getTrips({})
      .then((trips) => {
        const now = Date.now();
        setDepartures((trips || []).filter((t) => t.destinations && t.departure_date && new Date(t.departure_date).getTime() > now).slice(0, 3));
      })
      .catch(() => setDepartures([]));
  }, []);

  const load = useCallback(async () => {
    if (!userId) { setLoading(false); return; }
    try {
      const data = await getUserBookings(userId);
      setBookings(data || []);
    } catch (e) {
      console.error('Error loading bookings:', e);
      setBookings([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [userId, getUserBookings]);

  useFocusEffect(useCallback(() => {
    load();
    loadDepartures();
    // A top-up paid in a checkout the traveler left early is completed here.
    if (userId) {
      verifyPendingChangePayments()
        .then((result) => { if (result?.completed > 0) load(); })
        .catch(() => {});
    }
  }, [load, loadDepartures, userId]));

  const onRefresh = () => { setRefreshing(true); load(); };

  const handleRelease = async (booking) => {
    const seats = booking.seats || 1;
    const ok = await confirm({
      title: 'Release your seats?',
      message: `Your ${seats} ${seats === 1 ? 'seat goes' : 'seats go'} back on sale for other travelers. You can book again later if seats are still available.`,
      confirmText: 'Release seats',
      cancelText: 'Keep them',
      variant: 'warning',
    });
    if (!ok) return;
    setReleasingId(booking.id);
    try {
      await releaseUnpaidBooking(booking.id);
      showToast({ type: 'success', title: 'Seats released', message: 'Thanks for letting others go in your place.' });
      await load();
    } catch (error) {
      showToast({ type: 'error', title: 'Could not release seats', message: error?.message || 'Please try again.' });
    } finally {
      setReleasingId(null);
    }
  };

  const imageById = new Map(getInstantCachedDestinations().map((d) => [d.id, imageSource(d)]));
  const filtered = bookings.filter((booking) => bookingTab(booking) === activeTab);
  const upcomingCount = bookings.filter((booking) => bookingTab(booking) === 'upcoming').length;
  const empty = EMPTY[activeTab] ?? EMPTY.upcoming;

  if (loading) return <Loader />;

  return (
    <Page
      title="My trips"
      headerRight={upcomingCount > 0 ? (
        <View style={styles.countPill} accessibilityLabel={`${upcomingCount} upcoming`}>
          <Ionicons name="bus" size={13} color={C.navy} />
          <TText style={styles.countText}>{upcomingCount} upcoming</TText>
        </View>
      ) : null}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.gold} colors={[C.gold]} />}
    >
      <TText style={styles.lead}>Tickets, pickup details and travel plans</TText>

      <View style={styles.segmented} accessibilityRole="tablist">
        {TABS.map(({ key, label }) => (
          <Pressable
            key={key}
            onPress={() => setActiveTab(key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === key }}
            style={[styles.segment, activeTab === key && styles.segmentActive]}
          >
            <TText style={[styles.segmentText, activeTab === key && styles.segmentTextActive]}>{label}</TText>
          </Pressable>
        ))}
      </View>

      {filtered.length === 0 ? (
        <>
          <EmptyState icon={empty.icon} title={empty.title} message={empty.sub}>
            <Button label="Find a place" icon="compass-outline" variant="gold" onPress={() => navigation.navigateDeprecated('Search')} style={styles.explore} />
          </EmptyState>
          {activeTab === 'upcoming' && departures.length > 0 ? (
            <>
              <SectionHead title="Leaving soon" />
              <View style={styles.departures}>
                {departures.map((trip) => (
                  <DepartureRow key={String(trip.id)} trip={trip} onPress={() => navigation.navigateDeprecated('DestinationDetail', { destination: trip.destinations })} />
                ))}
              </View>
            </>
          ) : null}
        </>
      ) : (
        filtered.map((item) => (
          <BookingCard
            key={String(item.id)}
            item={item}
            image={imageById.get(item.destination_id) || null}
            onViewTicket={(b) => navigation.navigateDeprecated('Ticket', { booking: b })}
            onPay={(b) => navigation.navigateDeprecated('BookingFlow', { screen: 'Payment', params: { bookingId: b.id } })}
            onRelease={handleRelease}
            onChange={(b) => navigation.navigateDeprecated('ManageBooking', { booking: b })}
            releasing={releasingId === item.id}
          />
        ))
      )}
    </Page>
  );
};

const C = TMA.colors;

const styles = StyleSheet.create({
  hero: { minHeight: 92, padding: 14, borderWidth: 1, borderColor: 'rgba(255,184,0,0.24)', borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff9ea', ...TMA.shadow.soft },
  heroIcon: { width: 46, height: 46, borderRadius: 15, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
  heroCopy: { flex: 1, minWidth: 0 },
  heroEyebrow: { fontFamily: TMA.fonts.headingHeavy, fontSize: 8, letterSpacing: 1.3, color: C.goldDark, marginBottom: 2 },
  heroTitle: { fontFamily: TMA.fonts.headingHeavy, fontSize: 22, lineHeight: 25, color: C.navy },
  heroSub: { fontSize: 10, color: C.muted, marginTop: 4 },
  heroCount: { minWidth: 54, paddingVertical: 8, paddingHorizontal: 7, borderRadius: 14, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.76)' },
  heroCountNumber: { fontFamily: TMA.fonts.headingHeavy, fontSize: 17, color: C.navy },
  heroCountLabel: { fontFamily: TMA.fonts.headingHeavy, fontSize: 7, letterSpacing: 0.45, color: C.muted, marginTop: 4 },
  countPill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 99, backgroundColor: 'rgba(255,184,0,0.16)' },
  countText: { fontFamily: TMA.fonts.headingHeavy, fontSize: 11, color: C.navy },
  lead: { fontSize: 13, color: C.muted },
  segmented: { flexDirection: 'row', backgroundColor: '#eae7df', borderRadius: 14, padding: 4, marginTop: 14, marginBottom: 20 },
  segment: { flex: 1, borderRadius: 11, paddingVertical: 10, alignItems: 'center' },
  segmentActive: { backgroundColor: C.white, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.08, shadowRadius: 5, elevation: 2 },
  segmentText: { fontFamily: TMA.fonts.headingBold, fontSize: 11, color: C.muted },
  segmentTextActive: { color: C.navy },
  explore: { marginTop: 14 },
  departures: { gap: 10 },
  departure: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, paddingRight: 14, backgroundColor: C.white, borderRadius: TMA.radius.card, borderCurve: 'continuous', ...TMA.shadow.soft },
  pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
  departureThumb: { width: 52, height: 52, borderRadius: 12, overflow: 'hidden', backgroundColor: C.navy },
  departureBody: { flex: 1, minWidth: 0, gap: 2 },
  departureName: { fontFamily: TMA.fonts.headingBold, fontSize: 15, lineHeight: 20, color: C.navy },
  departureDate: { fontSize: 13, lineHeight: 17, color: C.muted },
  departurePrice: { fontFamily: TMA.fonts.headingHeavy, fontSize: 13, lineHeight: 17, color: C.goldDark },
  card: { marginBottom: 14, padding: 12, borderWidth: 1, borderColor: '#EAEAEA', borderRadius: 19, backgroundColor: C.white, ...TMA.shadow.soft },
  cardMain: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  cardImage: { width: 95, height: 95, borderRadius: 14, backgroundColor: C.paper },
  cardImageEmpty: { alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,184,0,0.12)' },
  cardBody: { flex: 1, minWidth: 0, paddingVertical: 2 },
  status: { fontFamily: TMA.fonts.headingHeavy, fontSize: 9, letterSpacing: 0.5, textTransform: 'uppercase' },
  cardTitle: { fontFamily: TMA.fonts.headingHeavy, fontSize: 15, color: C.navy, marginTop: 4, marginBottom: 5 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 4, marginVertical: 2 },
  lineText: { flex: 1, fontSize: 11, color: C.muted },
  cardFoot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  seats: { fontSize: 11, color: C.muted },
  price: { fontFamily: TMA.fonts.headingHeavy, fontSize: 12, color: C.goldDark },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 9, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: C.line, backgroundColor: C.white },
  actionPrimary: { backgroundColor: C.navy, borderColor: C.navy },
  actionPrimaryText: { fontFamily: TMA.fonts.headingHeavy, fontSize: 12, color: C.white },
  actionText: { fontFamily: TMA.fonts.headingBold, fontSize: 12, color: C.navy },
  actionDanger: { color: C.coral },
  note: { marginTop: 8, fontSize: 11, color: C.goldDark },
});

export default TripsScreen;
