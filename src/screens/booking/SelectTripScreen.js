import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FlowPage, FlowFooter, TText, Button, InfoNote, EmptyState, TMA } from '../../components/tma';
import { useLanguage } from '../../contexts/LanguageContext';
import { useBooking } from '../../contexts/BookingContext';
import { useFeedback } from '../../contexts/FeedbackContext';
import { getTrips } from '../../services/database';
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
  // Trips collecting interest live on the place's page as pledge cards, as in the Mini App.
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

      const data = await getTrips({ destinationId: destination.id });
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
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadTrips({ refresh: true })} />}
      footer={bookableTrips.length > 0 ? (
        <FlowFooter
          label="Per seat"
          value={tripToBook?.price ? formatTripPrice(tripToBook.price, tripToBook.currency) : null}
        >
          <Button label={tripToBook ? (t('continue') || 'Continue') : 'Choose a departure'} iconRight={tripToBook ? 'chevron-forward' : undefined} onPress={handleContinue} disabled={!tripToBook} />
        </FlowFooter>
      ) : null}
    >
      {bookableTrips.length === 0 ? (
        <EmptyState title="No trips available" message="Please check back later or choose another destination." />
      ) : null}

      {bookableTrips.map(renderTripCard)}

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
  details: { marginTop: 14, paddingTop: 14, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line, gap: 12 },
  detailSection: { gap: 4 },
  detailTitle: { fontFamily: TMA.fonts.headingBold, fontSize: 14, lineHeight: 19, color: C.navy },
  detailText: { fontSize: 14, lineHeight: 20, color: C.navy },
  detailItem: { flexDirection: 'row', gap: 6, alignItems: 'flex-start' },
});

export default SelectTripScreen;
