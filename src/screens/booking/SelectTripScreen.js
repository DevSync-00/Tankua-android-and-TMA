import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Image,
  ActivityIndicator,
  RefreshControl,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FlowPage, FlowFooter, TText, Button, Choice, InfoNote, EmptyState, Counter, ProgressBar, TMA } from '../../components/tma';
import { useLanguage } from '../../contexts/LanguageContext';
import { useBooking } from '../../contexts/BookingContext';
import { useFeedback } from '../../contexts/FeedbackContext';
import { expressTripInterest, getMyTripInterests, getTrips, getTripStations } from '../../services/database';
import { formatTripPrice } from '../../utils/tripCurrency';
import { tripBookingProblem } from '../../utils/tripBookable';

const SelectTripScreen = ({ navigation }) => {
  const { t } = useLanguage();
  const { currentBooking, updateBooking } = useBooking();
  const { showToast } = useFeedback();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState(currentBooking.trip || null);
  // This traveler's saved pledge per trip, what they are choosing now, and each trip's pickup points.
  const [pledges, setPledges] = useState({});
  const [drafts, setDrafts] = useState({});
  const [pickupsByTrip, setPickupsByTrip] = useState({});
  const [pendingInterestId, setPendingInterestId] = useState(null);
  const submittingInterest = useRef(false);

  const interestTrips = trips.filter((trip) => trip.status === 'collecting_interest');
  const bookableTrips = trips.filter((trip) => (
    (trip.status === 'upcoming' || trip.status === 'active')
    && Date.parse(trip.departure_date) > Date.now()
  ));
  // Only a priced departure can go forward; the app never invents a price.
  const tripToBook = bookableTrips.find((trip) => trip.id === selectedTrip?.id && !tripBookingProblem(trip));

  useEffect(() => {
    loadTrips();
  }, [currentBooking.destination]);

  const loadTrips = async ({ refresh = false } = {}) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);

    try {
      const destination = currentBooking.destination;

      if (!destination?.id) {
        const isBookingReset =
          !currentBooking.destination &&
          !currentBooking.provider &&
          !currentBooking.trip;
        
        if (isBookingReset) {
          navigation.getParent()?.navigateDeprecated('MainTabs', { screen: 'Home' });
          return;
        }
        
        showToast({ type: 'warning', title: 'Destination Required', message: 'Please select a destination first' });
        if (navigation.canGoBack()) {
          navigation.goBack();
        } else {
          navigation.getParent()?.navigateDeprecated('MainTabs', { screen: 'Home' });
        }
        return;
      }

      const data = await getTrips({ destinationId: destination.id, includeInterest: true });
      const interestIds = data.filter((trip) => trip.status === 'collecting_interest').map((trip) => trip.id);
      const [myInterests, pickupLists] = await Promise.all([
        getMyTripInterests(interestIds).catch((error) => {
          console.error('Error loading trip interests:', error);
          return null;
        }),
        Promise.all(interestIds.map((id) => getTripStations(id).catch(() => []))),
      ]);
      if (myInterests) {
        setPledges((previous) => ({ ...previous, ...myInterests }));
      }
      setPickupsByTrip(Object.fromEntries(interestIds.map((id, index) => [
        id,
        pickupLists[index]
          .filter((link) => link.pickup_stations?.is_active !== false)
          .map((link) => ({
            id: link.station_id,
            name: link.pickup_stations?.name || 'Pickup point',
            time: link.pickup_time,
            extraPrice: Number(link.extra_price || 0),
            isAddress: Boolean(link.pickup_stations?.is_address_pickup),
          })),
      ])));
      setTrips(data);
    } catch (error) {
      console.error('Error loading trips:', error);
      showToast({ type: 'error', title: 'Error', message: 'Failed to load available trips. Please try again.' });
    } finally {
      if (refresh) setRefreshing(false);
      else setLoading(false);
    }
  };

  const handleContinue = () => {
    if (tripToBook) {
      updateBooking({ 
        trip: tripToBook,
        provider: tripToBook.providers,
        tripType: tripToBook.trip_type,
        date: tripToBook.departure_date || tripToBook.date,
      });
      navigation.navigateDeprecated('SelectPickupStation');
    }
  };

  // Matches the database: one pledge becomes one booking, capped at 8 seats.
  const seatLimit = (trip) => Math.max(1, Math.min(8, trip.max_seats || 8));
  const draftFor = (trip) => {
    const saved = pledges[trip.id];
    const pickups = pickupsByTrip[trip.id] || [];
    return {
      seats: saved?.seats ?? 1,
      pickupStationId: saved?.pickupStationId ?? (pickups.length === 1 ? pickups[0].id : null),
      pickupAddress: saved?.pickupAddress ?? '',
      ...drafts[trip.id],
    };
  };
  const updateDraft = (trip, changes) => {
    setDrafts((previous) => ({ ...previous, [trip.id]: { ...draftFor(trip), ...changes } }));
  };
  const changeSeats = (trip, delta) => {
    updateDraft(trip, { seats: Math.min(seatLimit(trip), Math.max(1, draftFor(trip).seats + delta)) });
  };
  const draftProblem = (trip) => {
    const draft = draftFor(trip);
    const pickups = pickupsByTrip[trip.id] || [];
    if (pickups.length === 0) return null;
    const pickup = pickups.find((item) => item.id === draft.pickupStationId);
    if (!pickup) return 'Choose a pickup point';
    if (pickup.isAddress && draft.pickupAddress.trim().length < 5) return 'Enter your pickup address';
    return null;
  };
  const draftUnchanged = (trip) => {
    const saved = pledges[trip.id];
    const draft = draftFor(trip);
    return Boolean(saved)
      && saved.seats === draft.seats
      && saved.pickupStationId === draft.pickupStationId
      && (saved.pickupAddress || '') === draft.pickupAddress.trim();
  };

  const handleExpressInterest = async (trip) => {
    const draft = draftFor(trip);
    if (submittingInterest.current || draftUnchanged(trip) || draftProblem(trip)) return;

    submittingInterest.current = true;
    setPendingInterestId(trip.id);
    try {
      const wasPledged = pledges[trip.id] != null;
      const pickup = (pickupsByTrip[trip.id] || []).find((item) => item.id === draft.pickupStationId);
      const result = await expressTripInterest(trip.id, {
        seats: draft.seats,
        pickupStationId: draft.pickupStationId,
        pickupAddress: pickup?.isAddress ? draft.pickupAddress : null,
      });
      if (result.interested && result.seats != null) {
        const saved = {
          seats: result.seats,
          pickupStationId: result.pickup_station_id ?? null,
          pickupAddress: result.pickup_address ?? '',
          bookingId: result.booking_id ?? null,
        };
        setPledges((previous) => ({ ...previous, [trip.id]: saved }));
        setDrafts((previous) => ({ ...previous, [trip.id]: saved }));
      }
      setTrips((previous) => previous.map((item) => item.id === trip.id
        ? { ...item, status: result.status, interest_count: result.interest_count }
        : item));
      const seatWord = `${result.seats} ${result.seats === 1 ? 'seat' : 'seats'}`;
      if (result.reservation_result === 'reserved') {
        showToast({ type: 'success', title: 'Your seats are reserved', message: `Your pledge reached the group goal. Your ${seatWord} ${result.seats === 1 ? 'is' : 'are'} held for you in My Trips.` });
      } else if ((result.status === 'upcoming' || result.status === 'active')
        && Date.parse(trip.departure_date) > Date.now()) {
        showToast({ type: 'success', title: 'Booking is open', message: 'The group goal was reached. You can now book this trip.' });
      } else if (result.status === 'collecting_interest' && result.interested) {
        showToast({
          type: 'success',
          title: wasPledged ? 'Pledge updated' : 'Seats pledged',
          message: `${seatWord} pledged. When the goal is reached we'll reserve them and message you.`,
        });
      } else {
        showToast({ type: 'warning', title: 'Trip unavailable', message: 'This trip is no longer accepting interest.' });
      }
    } catch (error) {
      console.error('Error expressing trip interest:', error);
      const message = /pickup|address|seats/i.test(error?.message || '') ? error.message : 'Refresh the trips and try again.';
      showToast({ type: 'error', title: 'Pledge not saved', message });
    } finally {
      submittingInterest.current = false;
      setPendingInterestId(null);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'TBD';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  const formatTime = (dateString) => {
    if (!dateString || !Number.isFinite(Date.parse(dateString))) return null;
    return new Date(dateString).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  };

  const tripTypeLabel = (trip) => String(trip.trip_type || 'scheduled').split('_').join(' ');
  const shortDate = (value) => (value ? new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '');

  const renderTripCard = (trip) => {
    const provider = trip.providers;
    const departure = trip.departure_date || trip.date;
    const when = departure && Number.isFinite(Date.parse(departure)) ? new Date(departure) : null;
    const unpriced = tripBookingProblem(trip) === 'no-price';
    const selected = !unpriced && selectedTrip?.id === trip.id;
    const seatsLeft = Number(trip.available_seats || 0);
    const fewSeats = seatsLeft > 0 && seatsLeft <= 5;
    const rating = Number(provider?.rating || 0);
    const time = formatTime(departure);
    const returnText = trip.return_date ? `Back ${shortDate(trip.return_date)}${formatTime(trip.return_date) ? ', ' + formatTime(trip.return_date) : ''}` : 'One way';
    return (
      <Pressable
        key={trip.id}
        onPress={() => setSelectedTrip(trip)}
        disabled={unpriced}
        accessibilityRole="radio"
        accessibilityState={{ selected, disabled: unpriced }}
        accessibilityLabel={[when ? formatDate(departure) : null, time, provider?.name, trip.price ? formatTripPrice(trip.price, trip.currency) + ' per seat' : null].filter(Boolean).join(', ')}
        style={({ pressed }) => [styles.tripCard, selected && styles.tripCardSelected, unpriced && styles.tripCardOff, pressed && !unpriced && styles.pressed]}
      >
        <View style={styles.tripMain}>
          <View style={[styles.dateTile, selected && styles.dateTileSelected]}>
            <TText style={styles.dateWeekday}>{when ? when.toLocaleDateString('en-US', { weekday: 'short' }) : ''}</TText>
            <TText style={styles.dateDay}>{when ? when.getDate() : '?'}</TText>
            <TText style={styles.dateMonth}>{when ? when.toLocaleDateString('en-US', { month: 'short' }) : ''}</TText>
          </View>
          <View style={styles.tripBody}>
            <TText style={styles.tripTime} numberOfLines={1}>{time ? `Leaves ${time}` : 'Time to be confirmed'}</TText>
            <TText style={styles.small} numberOfLines={1}>{returnText} · <TText style={styles.capitalize}>{tripTypeLabel(trip)}</TText></TText>
            <View style={styles.operator}>
              {provider?.logo_url ? <Image source={{ uri: provider.logo_url }} style={styles.operatorLogo} /> : null}
              <TText style={styles.operatorName} numberOfLines={1}>{provider?.name || 'Travel provider'}</TText>
              {rating > 0 ? (
                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={11} color={C.gold} />
                  <TText style={styles.small}>{rating.toFixed(1)}</TText>
                </View>
              ) : null}
            </View>
          </View>
          <View style={styles.priceCol}>
            <TText style={styles.price} numberOfLines={1}>{unpriced ? 'No price yet' : formatTripPrice(trip.price, trip.currency)}</TText>
            {unpriced ? null : <TText style={styles.small}>per seat</TText>}
          </View>
        </View>
        <View style={styles.cardFoot}>
          <View style={styles.footLeft}>
            <Ionicons name="people-outline" size={14} color={fewSeats ? C.goldDark : C.muted} />
            <TText style={[styles.small, fewSeats && styles.fewSeats]}>
              {unpriced ? "Can't be booked until the operator sets a price" : fewSeats ? `Only ${seatsLeft} ${seatsLeft === 1 ? 'seat' : 'seats'} left` : `${seatsLeft} seats available`}
            </TText>
          </View>
          {selected ? (
            <View style={styles.selectedTag}>
              <Ionicons name="checkmark" size={13} color={C.navy} />
              <TText style={styles.selectedText}>Selected</TText>
            </View>
          ) : null}
        </View>
        {selected && (trip.summary || trip.itinerary || trip.inclusions?.length || trip.meeting_instructions) ? (
          <View style={styles.details}>
            {trip.summary ? <TText style={styles.detailText}>{trip.summary}</TText> : null}
            {trip.itinerary ? <DetailSection title="Itinerary" text={trip.itinerary} /> : null}
            {trip.inclusions?.length ? <DetailSection title="What's included" items={trip.inclusions} icon="checkmark" /> : null}
            {trip.exclusions?.length ? <DetailSection title="Not included" items={trip.exclusions} icon="close" /> : null}
            {trip.meeting_instructions ? <DetailSection title="Meeting instructions" text={trip.meeting_instructions} /> : null}
            {trip.what_to_bring ? <DetailSection title="What to bring" text={trip.what_to_bring} /> : null}
            {trip.cancellation_policy ? <DetailSection title="Cancellation policy" text={trip.cancellation_policy} /> : null}
          </View>
        ) : null}
      </Pressable>
    );
  };

  const renderInterestCard = (trip) => {
    const pledged = pledges[trip.id];
    const draft = draftFor(trip);
    const seats = draft.seats;
    const pickups = pickupsByTrip[trip.id] || [];
    const chosenPickup = pickups.find((item) => item.id === draft.pickupStationId);
    const problem = draftProblem(trip);
    const unchanged = draftUnchanged(trip);
    const seatWord = `${seats} ${seats === 1 ? 'seat' : 'seats'}`;
    const goal = trip.minimum_interest || 0;
    const count = trip.interest_count || 0;
    const busy = refreshing || pendingInterestId !== null;
    return (
      <View key={trip.id} style={styles.tripCard}>
        <TText style={styles.eyebrow}>Planned departure</TText>
        <TText style={styles.providerName} numberOfLines={1}>{trip.providers?.name || 'Travel provider'}</TText>
        <TText style={styles.small}>
          {formatDate(trip.departure_date || trip.date)}
          {trip.price != null ? ` · ${formatTripPrice(trip.price, trip.currency)} per person` : ''}
        </TText>
        {trip.summary ? <TText style={[styles.detailText, styles.gapTop]}>{trip.summary}</TText> : null}
        {goal > 0 ? (
          <View style={styles.interestProgress} accessible accessibilityLabel={`${count} of ${goal} seats pledged`}>
            <ProgressBar value={count / goal} />
            <TText style={styles.small}>{count} of {goal} seats pledged{goal > count ? ` · ${goal - count} to go` : ''}</TText>
          </View>
        ) : null}
        <View style={styles.gapTop}>
          <Counter value={seats} max={seatLimit(trip)} unit={seats === 1 ? 'seat' : 'seats'} disabled={busy} onChange={(next) => changeSeats(trip, next - seats)} />
        </View>
        {pickups.length > 0 ? (
          <View style={styles.gapTop} accessibilityRole="radiogroup" accessibilityLabel="Pickup point">
            <TText style={[styles.eyebrow, styles.gapBottom]}>Pickup point</TText>
            {pickups.map((pickup) => (
              <Choice key={pickup.id} selected={pickup.id === draft.pickupStationId} disabled={busy} onPress={() => updateDraft(trip, { pickupStationId: pickup.id })} style={styles.compactChoice}>
                <TText style={styles.choiceTitle} numberOfLines={1}>{pickup.name}</TText>
                <TText style={styles.small}>
                  {pickup.time ? pickup.time.slice(0, 5) + ' EAT' : 'Time to be confirmed'}
                  {pickup.extraPrice > 0 ? ` · +${formatTripPrice(pickup.extraPrice, trip.currency)}` : ''}
                </TText>
              </Choice>
            ))}
            {chosenPickup?.isAddress ? (
              <TextInput
                style={styles.input}
                value={draft.pickupAddress}
                onChangeText={(text) => updateDraft(trip, { pickupAddress: text })}
                placeholder="Your pickup address, e.g. Bole, near Edna Mall"
                placeholderTextColor={C.muted}
                maxLength={240}
                editable={!busy}
                accessibilityLabel="Pickup address"
              />
            ) : null}
          </View>
        ) : null}
        <TText style={[styles.small, styles.gapTop]}>
          {pledged?.bookingId
            ? 'Your seats are reserved. See My Trips.'
            : 'When the goal is reached, we reserve your seats automatically. You pay only once the trip is confirmed.'}
        </TText>
        <Button
          style={styles.gapTop}
          variant="secondary"
          icon="hand-left-outline"
          label={problem && !unchanged
            ? problem
            : pledged == null
              ? `Pledge ${seatWord}`
              : unchanged
                ? `${pledged.seats} ${pledged.seats === 1 ? 'seat' : 'seats'} pledged`
                : 'Update pledge'}
          onPress={() => handleExpressInterest(trip)}
          disabled={busy || unchanged || Boolean(problem)}
          loading={pendingInterestId === trip.id}
        />
      </View>
    );
  };

  const destinationName = currentBooking.destination?.name || 'this destination';

  if (loading) {
    return (
      <FlowPage routeName="SelectTrip" onBack={() => navigation.goBack()} scroll={false}>
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={C.gold} />
          <TText style={styles.small}>Loading available trips...</TText>
        </View>
      </FlowPage>
    );
  }

  return (
    <FlowPage
      routeName="SelectTrip"
      onBack={() => navigation.goBack()}
      title="Choose a departure"
      subtitle={`Trips to ${destinationName}. Pick one to see the details.`}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { if (!submittingInterest.current) loadTrips({ refresh: true }); }} />}
      footer={bookableTrips.length > 0 ? (
        <FlowFooter
          label="Per seat"
          value={tripToBook?.price ? formatTripPrice(tripToBook.price, tripToBook.currency) : null}
        >
          <Button label={tripToBook ? (t('continue') || 'Continue') : 'Choose a departure'} iconRight={tripToBook ? 'chevron-forward' : undefined} onPress={handleContinue} disabled={!tripToBook} />
        </FlowFooter>
      ) : null}
    >
      {bookableTrips.length === 0 && interestTrips.length === 0 ? (
        <EmptyState title="No trips available" message="Please check back later or choose another destination." />
      ) : null}

      {bookableTrips.map(renderTripCard)}

      {interestTrips.length > 0 ? (
        <View style={styles.gapTop}>
          <TText style={styles.sectionTitle}>Planned departures</TText>
          <TText style={[styles.small, styles.gapBottom]}>
            Reservations open once enough seats are pledged. Pledging is free, and we'll message you when it happens.
          </TText>
          {interestTrips.map(renderInterestCard)}
        </View>
      ) : null}

      {bookableTrips.length > 0 ? (
        <InfoNote title="Transparent pricing">Tankua adds a 5% service fee at checkout.</InfoNote>
      ) : null}
    </FlowPage>
  );
};

function DetailSection({ title, text, items, icon }) {
  return (
    <View style={styles.detailSection}>
      <TText style={styles.detailTitle}>{title}</TText>
      {text ? <TText style={styles.detailText}>{text}</TText> : null}
      {items ? items.map((item, index) => (
        <View key={index} style={styles.detailItem}>
          <Ionicons name={icon} size={14} color={icon === 'close' ? C.coral : C.green} />
          <TText style={[styles.detailText, styles.flex]}>{item}</TText>
        </View>
      )) : null}
    </View>
  );
}

const C = TMA.colors;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  capitalize: { textTransform: 'capitalize', fontSize: 12, color: C.muted },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  tripCard: { padding: 14, marginBottom: 12, borderWidth: 1.5, borderColor: 'transparent', borderRadius: 20, borderCurve: 'continuous', backgroundColor: C.white, ...TMA.shadow.soft },
  tripCardSelected: { borderColor: C.gold, backgroundColor: '#fffdf7' },
  tripCardOff: { opacity: 0.6 },
  pressed: { transform: [{ scale: 0.99 }] },
  tripMain: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  dateTile: { width: 58, paddingVertical: 8, borderRadius: 14, borderCurve: 'continuous', alignItems: 'center', backgroundColor: 'rgba(255,184,0,0.12)' },
  dateTileSelected: { backgroundColor: C.gold },
  dateWeekday: { fontFamily: TMA.fonts.bodySemi, fontSize: 11, lineHeight: 14, color: C.navy },
  dateDay: { fontFamily: TMA.fonts.headingHeavy, fontSize: 24, lineHeight: 28, color: C.navy },
  dateMonth: { fontFamily: TMA.fonts.bodySemi, fontSize: 11, lineHeight: 14, color: C.navy },
  tripBody: { flex: 1, minWidth: 0, gap: 3 },
  tripTime: { fontFamily: TMA.fonts.headingHeavy, fontSize: 16, lineHeight: 21, color: C.navy },
  operator: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  operatorLogo: { width: 18, height: 18, borderRadius: 5, backgroundColor: C.paper },
  operatorName: { fontFamily: TMA.fonts.bodySemi, fontSize: 13, lineHeight: 17, color: C.navy, flexShrink: 1 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  priceCol: { alignItems: 'flex-end', maxWidth: 110 },
  price: { fontFamily: TMA.fonts.headingHeavy, fontSize: 16, lineHeight: 21, color: C.navy },
  small: { fontSize: 12, lineHeight: 16, color: C.muted },
  fewSeats: { color: C.goldDark, fontFamily: TMA.fonts.bodySemi },
  cardFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 12, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  footLeft: { flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 1 },
  selectedTag: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, backgroundColor: 'rgba(255,184,0,0.18)' },
  selectedText: { fontFamily: TMA.fonts.headingBold, fontSize: 12, lineHeight: 16, color: C.navy },
  eyebrow: { fontFamily: TMA.fonts.bodySemi, fontSize: 12, lineHeight: 16, color: C.goldDark },
  providerName: { fontFamily: TMA.fonts.headingHeavy, fontSize: 16, lineHeight: 21, color: C.navy, marginTop: 1 },
  sectionTitle: { fontFamily: TMA.fonts.headingHeavy, fontSize: 20, lineHeight: 25, color: C.navy, marginBottom: 2 },
  details: { marginTop: 14, paddingTop: 14, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line, gap: 12 },
  detailSection: { gap: 4 },
  detailTitle: { fontFamily: TMA.fonts.headingBold, fontSize: 14, lineHeight: 19, color: C.navy },
  detailText: { fontSize: 14, lineHeight: 20, color: C.navy },
  detailItem: { flexDirection: 'row', gap: 6, alignItems: 'flex-start' },
  interestProgress: { marginTop: 12, gap: 6 },
  gapTop: { marginTop: 12 },
  gapBottom: { marginBottom: 8 },
  compactChoice: { minHeight: 56 },
  choiceTitle: { fontFamily: TMA.fonts.headingBold, fontSize: 15, lineHeight: 20, color: C.navy },
  input: { marginTop: 4, borderWidth: 1.5, borderColor: C.line, borderRadius: 14, backgroundColor: C.white, paddingHorizontal: 14, paddingVertical: 12, fontFamily: TMA.fonts.body, fontSize: 15, color: C.navy },
});

export default SelectTripScreen;
