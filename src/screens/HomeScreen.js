import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, StyleSheet, Pressable, useWindowDimensions, StatusBar, RefreshControl, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { Page, TText, Chips, SectionHead, HeroCard, DestinationCard, DepartureRow, EmptyState, TMA } from '../components/tma';
import { useAuth } from '../contexts/AuthContext';
import { useBooking } from '../contexts/BookingContext';
import { useFeedback } from '../contexts/FeedbackContext';
import { useFocusEffect } from '@react-navigation/native';
import { PLACEHOLDER_URLS, getTrips } from '../services/database';
import {
  categoriesFromDestinations, categoryLabel, placeLine, hasOwnPhoto, photoFirst,
  pickFeatured, pickPopular, greetingName, nearbyPlaces,
} from '../utils/destinationDisplay';
import { seasonalMoment } from '../utils/seasonalMoment';
import { getDestinationsSWR, subscribeDestinationUpdates, getInstantCachedDestinations } from '../services/destinationCache';
import { SkeletonCard } from '../components/SkeletonLoader';
import WeekendPlannerLink from '../components/WeekendPlannerLink';
import SeasonalCard from '../components/SeasonalCard';
import NextTripCard from '../components/NextTripCard';
import GuideCard from '../components/GuideCard';
import PassportNudge from '../components/PassportNudge';
import { getRecentIds } from '../services/recentlyViewed';
import { nextTrip } from '../utils/bookingStatus';
import { getCachedGuides, fetchGuides } from '../services/guides';
import { deduplicateDestinations } from '../utils/destinationUtils';

const C = TMA.colors;
const PAD = TMA.layout.pagePadding;

const toItem = (destination) => ({
  id: destination.id,
  name: destination.name,
  description: destination.description || '',
  region: destination.region || '',
  city: destination.city || '',
  images: destination.images || [],
  tags: destination.tags || [],
  category: destination.category || 'other',
  location: destination.location || null,
  rating: destination.rating || 0,
  review_count: destination.review_count || 0,
  price: destination.price || null,
  estimated_duration: destination.estimated_duration || null,
  is_verified: Boolean(destination.is_verified),
  // Admin picks, shared with the Telegram Mini App.
  is_featured: Boolean(destination.is_featured),
  is_popular: Boolean(destination.is_popular),
});
const transformItems = (data) => deduplicateDestinations((data || []).map(toItem));

const ratingLabel = (item) => (item.rating > 0 && item.review_count > 0 ? Number(item.rating).toFixed(1) : null);
const priceLabel = (item) => (item.price > 0 ? `From ETB ${Number(item.price).toLocaleString()}` : null);
const kmLabel = (km) => (km < 1 ? 'Under 1 km away' : `${Math.round(km)} km away`);

const HomeScreen = ({ navigation }) => {
  const { width } = useWindowDimensions();
  const { user } = useAuth();
  const { getUserBookings } = useBooking();
  const { showToast } = useFeedback();
  const firstName = greetingName(user);
  const userId = user?.id;

  const initialCache = getInstantCachedDestinations();
  const [destinations, setDestinations] = useState(() => transformItems(initialCache));
  const [loading, setLoading] = useState(initialCache.length === 0);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [departures, setDepartures] = useState([]);
  const [upcoming, setUpcoming] = useState(null);
  const [guides, setGuides] = useState([]);
  const [recentIds, setRecentIds] = useState([]);
  // 'unknown' until checked; 'ask' shows the opt-in row; 'granted' with a position shows Near you.
  const [locationState, setLocationState] = useState({ status: 'unknown', here: null });

  const loadDestinations = useCallback(async (forceRefresh = false) => {
    try {
      const { data } = await getDestinationsSWR({ forceRefresh });
      setDestinations(transformItems(data));
    } catch (err) {
      console.log('Could not fetch destinations (network/offline):', err?.message || err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadDepartures = useCallback(async () => {
    try {
      const trips = await getTrips({});
      const now = Date.now();
      setDepartures((trips || []).filter((t) => t.destinations && t.departure_date && Date.parse(t.departure_date) > now).slice(0, 3));
    } catch {
      setDepartures([]);
    }
  }, []);

  const loadNextTrip = useCallback(async () => {
    if (!userId) { setUpcoming(null); return; }
    try {
      setUpcoming(nextTrip(await getUserBookings(userId)));
    } catch {
      // Keep whatever we showed last; Trips has the full list.
    }
  }, [userId, getUserBookings]);

  const loadGuides = useCallback(async () => {
    const cached = await getCachedGuides();
    if (cached.length) setGuides(cached);
    const fresh = await fetchGuides();
    if (fresh) setGuides(fresh);
  }, []);

  const readPosition = useCallback(async () => {
    const position = (await Location.getLastKnownPositionAsync()) || (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
    if (position?.coords) {
      setLocationState({ status: 'granted', here: { lat: position.coords.latitude, lng: position.coords.longitude } });
    }
  }, []);

  // Never prompts on open: only reads a location the traveler already allowed.
  const checkLocation = useCallback(async () => {
    try {
      const { status, canAskAgain } = await Location.getForegroundPermissionsAsync();
      if (status === 'granted') return readPosition();
      setLocationState({ status: canAskAgain ? 'ask' : 'denied', here: null });
    } catch {
      setLocationState({ status: 'denied', here: null });
    }
  }, [readPosition]);

  const askForLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') await readPosition();
      else setLocationState({ status: 'denied', here: null });
    } catch {
      setLocationState({ status: 'denied', here: null });
    }
  };

  useEffect(() => {
    loadDestinations();
    loadDepartures();
    loadGuides();
    checkLocation();
    return subscribeDestinationUpdates((fresh) => {
      setDestinations(transformItems(fresh));
      setLoading(false);
    });
  }, [loadDestinations, loadDepartures, loadGuides, checkLocation]);

  // A booking made or paid elsewhere should show as soon as Home is back in view.
  useFocusEffect(useCallback(() => {
    loadNextTrip();
    getRecentIds().then(setRecentIds);
  }, [loadNextTrip]));

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadDestinations(true), loadDepartures(), loadNextTrip(), loadGuides()]);
    setRefreshing(false);
  };

  const openPlace = (destination) => navigation.navigateDeprecated('DestinationDetail', { destination });

  const categoryChips = useMemo(() => categoriesFromDestinations(destinations), [destinations]);
  const browsing = selectedCategory === 'all';
  const featured = useMemo(() => pickFeatured(destinations, PLACEHOLDER_URLS), [destinations]);
  const popular = useMemo(() => pickPopular(destinations, PLACEHOLDER_URLS), [destinations]);
  const inCategory = useMemo(
    () => photoFirst(destinations.filter((d) => String(d.category || '').toLowerCase() === selectedCategory), PLACEHOLDER_URLS),
    [destinations, selectedCategory],
  );
  const nearby = useMemo(
    () => (locationState.here ? nearbyPlaces(destinations, locationState.here, 8) : []),
    [destinations, locationState.here],
  );
  const moment = seasonalMoment();
  const recent = useMemo(() => {
    const byId = new Map(destinations.map((d) => [d.id, d]));
    return recentIds.map((id) => byId.get(id)).filter(Boolean);
  }, [destinations, recentIds]);
  const upcomingPlace = upcoming ? destinations.find((d) => d.id === upcoming.destination_id) : null;

  const heroWidth = Math.min(340, width - PAD * 2 - 44);
  const gridWidth = (width - PAD * 2 - 12) / 2;
  const nearWidth = 150;
  const grid = browsing ? popular : inCategory;

  return (
    <Page
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.gold} />}
      compactTitle="Explore Ethiopia"
      header={(
        <View style={styles.titleBlock}>
          {firstName ? <TText style={styles.greeting} numberOfLines={1}>Selam, {firstName}</TText> : null}
          <TText style={styles.title} numberOfLines={1} accessibilityRole="header">
            Explore <TText style={styles.titleAccent}>Ethiopia</TText>
          </TText>
        </View>
      )}
      headerRight={(
        <Pressable style={styles.iconButton} onPress={() => navigation.navigateDeprecated('Notifications')} accessibilityRole="button" accessibilityLabel="Notifications">
          <Ionicons name="notifications-outline" size={20} color={C.navy} />
        </Pressable>
      )}
    >
      <StatusBar barStyle="dark-content" backgroundColor={C.paper} />

      <Pressable style={({ pressed }) => [styles.searchBar, pressed && styles.pressed]} onPress={() => navigation.navigateDeprecated('Search')} accessibilityRole="search" accessibilityLabel="Search places and cities">
        <Ionicons name="search" size={18} color={C.muted} />
        <TText style={styles.searchPlaceholder} numberOfLines={1}>Search places and cities</TText>
      </Pressable>

      {browsing && upcoming ? (
        <NextTripCard
          booking={upcoming}
          destination={upcomingPlace}
          style={styles.nextTrip}
          onTicket={(b) => navigation.navigateDeprecated('Ticket', { booking: b })}
          onPay={(b) => navigation.navigateDeprecated('BookingFlow', { screen: 'Payment', params: { bookingId: b.id } })}
          onOpenTrips={() => navigation.navigate('Trips')}
        />
      ) : null}

      {categoryChips.length > 2 ? (
        <Chips items={categoryChips} value={selectedCategory} onChange={setSelectedCategory} style={styles.bleed} contentContainerStyle={styles.bleedContent} />
      ) : null}

      {browsing && featured.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.bleed, styles.featuredScroll]} contentContainerStyle={[styles.bleedContent, styles.featuredRow]} snapToInterval={heroWidth + 12} snapToAlignment="start" decelerationRate="fast">
          {featured.map((item) => (
            <HeroCard
              key={'featured-' + item.id}
              width={heroWidth}
              style={styles.hero}
              image={item}
              hasPhoto={hasOwnPhoto(item, PLACEHOLDER_URLS)}
              category={item.category}
              title={item.name}
              location={placeLine(item)}
              rating={ratingLabel(item)}
              price={priceLabel(item)}
              onPress={() => openPlace(item)}
            />
          ))}
        </ScrollView>
      ) : null}

      {browsing && moment ? <SeasonalCard moment={moment} style={styles.block} /> : null}

      {browsing && departures.length > 0 ? (
        <>
          <SectionHead title="Leaving soon" />
          <View style={styles.list}>
            {departures.map((trip) => (
              <DepartureRow key={'trip-' + trip.id} trip={trip} onPress={() => openPlace(trip.destinations)} />
            ))}
          </View>
        </>
      ) : null}

      {browsing && nearby.length > 0 ? (
        <>
          <SectionHead title="Near you" actionLabel="Map" onAction={() => navigation.navigate('Map')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={[styles.bleedContent, styles.nearRow]}>
            {nearby.map((item) => (
              <DestinationCard
                key={'near-' + item.id}
                style={{ width: nearWidth }}
                destination={item}
                hasPhoto={hasOwnPhoto(item, PLACEHOLDER_URLS)}
                price={kmLabel(item.distanceKm)}
                onPress={() => openPlace(item)}
              />
            ))}
          </ScrollView>
        </>
      ) : null}

      {browsing && recent.length > 0 ? (
        <>
          <SectionHead title="Recently viewed" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={[styles.bleedContent, styles.nearRow]}>
            {recent.map((item) => (
              <DestinationCard
                key={'recent-' + item.id}
                style={{ width: nearWidth }}
                destination={item}
                hasPhoto={hasOwnPhoto(item, PLACEHOLDER_URLS)}
                onPress={() => openPlace(item)}
              />
            ))}
          </ScrollView>
        </>
      ) : null}

      {browsing && locationState.status === 'ask' ? (
        <Pressable onPress={askForLocation} style={({ pressed }) => [styles.locationRow, pressed && styles.pressed]} accessibilityRole="button" accessibilityHint="Asks for permission to use your location">
          <Ionicons name="navigate-outline" size={18} color={C.goldDark} />
          <TText style={styles.locationText}>See places near you</TText>
          <Ionicons name="chevron-forward" size={16} color={C.navInactive} />
        </Pressable>
      ) : null}

      {browsing ? <WeekendPlannerLink style={styles.block} /> : null}

      {browsing && guides.length > 0 ? (
        <>
          <SectionHead title="Guides" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={[styles.bleedContent, styles.guideRow]}>
            {guides.map((guide) => (
              <GuideCard
                key={'guide-' + guide.slug}
                guide={guide}
                onError={() => showToast({ type: 'error', title: 'Could not open the guide', message: 'Try again in a moment.' })}
              />
            ))}
          </ScrollView>
        </>
      ) : null}

      {browsing && userId ? <PassportNudge style={styles.passport} onPress={() => navigation.navigate('Passport')} /> : null}

      <SectionHead
        title={browsing ? 'Popular destinations' : categoryLabel(selectedCategory)}
        actionLabel={browsing ? 'See all' : undefined}
        onAction={browsing ? () => navigation.navigateDeprecated('Search') : undefined}
      />
      <View style={styles.grid}>
        {loading && grid.length === 0 ? (
          Array.from({ length: 4 }).map((_, index) => (
            <View key={`skeleton-${index}`} style={{ width: gridWidth }}>
              <SkeletonCard width={gridWidth} height={Math.round(gridWidth / 0.8)} />
            </View>
          ))
        ) : grid.length > 0 ? (
          grid.map((item) => (
            <DestinationCard
              key={'grid-' + item.id}
              style={{ width: gridWidth }}
              destination={item}
              hasPhoto={hasOwnPhoto(item, PLACEHOLDER_URLS)}
              rating={ratingLabel(item)}
              price={item.price > 0 ? `ETB ${Number(item.price).toLocaleString()}` : null}
              onPress={() => openPlace(item)}
            />
          ))
        ) : (
          <EmptyState icon="compass-outline" title="Nothing here yet" message="Try another category or pull to refresh." style={styles.fullWidth} />
        )}
      </View>
    </Page>
  );
};

const styles = StyleSheet.create({
  titleBlock: { flex: 1 },
  greeting: { fontFamily: TMA.fonts.bodyMedium, fontSize: 14, lineHeight: 19, color: C.muted },
  title: { fontFamily: TMA.fonts.headingHeavy, fontSize: 30, lineHeight: 36, letterSpacing: -0.8, color: C.navy },
  titleAccent: { fontFamily: TMA.fonts.headingHeavy, fontSize: 30, color: C.coral },
  iconButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', ...TMA.shadow.soft },
  searchBar: { height: 50, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, marginBottom: 14, borderRadius: 16, borderCurve: 'continuous', backgroundColor: C.white, ...TMA.shadow.soft },
  searchPlaceholder: { flex: 1, fontFamily: TMA.fonts.body, fontSize: 15, lineHeight: 20, color: C.muted },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  bleed: { marginHorizontal: -PAD },
  bleedContent: { paddingHorizontal: PAD },
  featuredScroll: { marginTop: 16 },
  featuredRow: { gap: 12, paddingTop: 2, paddingBottom: 18 },
  // Shorter than a full-screen portrait so the next sections show below it.
  hero: { aspectRatio: 1.05 },
  block: { marginTop: 6 },
  list: { gap: 10 },
  nearRow: { gap: 12, paddingBottom: 6 },
  guideRow: { gap: 12, paddingBottom: 6 },
  nextTrip: { marginBottom: 14 },
  passport: { marginTop: 20 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 16, borderCurve: 'continuous', backgroundColor: C.white, ...TMA.shadow.soft },
  locationText: { flex: 1, fontFamily: TMA.fonts.headingBold, fontSize: 15, lineHeight: 20, color: C.navy },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  fullWidth: { width: '100%' },
});

export default HomeScreen;
