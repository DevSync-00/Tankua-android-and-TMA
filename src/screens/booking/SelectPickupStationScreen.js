import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  Pressable,
  useWindowDimensions,
  ActivityIndicator,
} from 'react-native';
import OsmMapView from '../../components/OsmMapView';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { FlowPage, TText, Button, EmptyState, TMA } from '../../components/tma';
import TripStrip from '../../components/booking/TripStrip';
import { useLanguage } from '../../contexts/LanguageContext';
import { useBooking } from '../../contexts/BookingContext';
import { useFeedback } from '../../contexts/FeedbackContext';
import { getTripStations, getProviderPickupStations } from '../../services/database';
import { formatTripPrice, getTripCurrency } from '../../utils/tripCurrency';

const SelectPickupStationScreen = ({ navigation }) => {
  const { width, height } = useWindowDimensions();
  const { t } = useLanguage();
  const { currentBooking, updateBooking } = useBooking();
  const currency = getTripCurrency(currentBooking.trip?.currency);
  const { showToast } = useFeedback();
  const [selectedStation, setSelectedStation] = useState(null);
  const [pickupAddress, setPickupAddress] = useState('');
  const addressValid = pickupAddress.trim().length >= 5;
  const [viewMode, setViewMode] = useState('list');
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [region, setRegion] = useState({
    latitude: 9.0320,
    longitude: 38.7469,
    latitudeDelta: 0.15,
    longitudeDelta: 0.15,
  });
  const [tracksViewChanges, setTracksViewChanges] = useState(true);

  // Tamed subtle animation values
  const mapCardTranslateY = useSharedValue(120);
  const mapCardOpacity = useSharedValue(0);

  useEffect(() => {
    loadStations();
  }, []);

  useEffect(() => {
    setTracksViewChanges(true);
    const timer = setTimeout(() => setTracksViewChanges(false), 600);
    return () => clearTimeout(timer);
  }, [stations, selectedStation, viewMode]);

  useEffect(() => {
    if (selectedStation && viewMode === 'map') {
      mapCardTranslateY.value = withTiming(0, { duration: 250 });
      mapCardOpacity.value = withTiming(1, { duration: 250 });
    } else {
      mapCardTranslateY.value = withTiming(120, { duration: 200 });
      mapCardOpacity.value = withTiming(0, { duration: 200 });
    }
  }, [selectedStation, viewMode]);

  const loadStations = async () => {
    try {
      setLoading(true);
      let rows = currentBooking.trip?.id
        ? await getTripStations(currentBooking.trip.id)
        : await getProviderPickupStations(currentBooking.provider?.id);
      
      if (rows.length === 0 && currentBooking.provider?.id && currency === 'ETB') {
        rows = (await getProviderPickupStations(currentBooking.provider.id)).filter(station => !station.is_address_pickup);
      }
      
      const normalized = rows.map((row) => {
        const station = row.pickup_stations || row;
        return {
          ...station,
          lat: Number(station.lat ?? station.latitude),
          lng: Number(station.lng ?? station.longitude),
          pickupTime: row.pickup_time || station.pickup_time || 'TBD',
          extraPrice: Number(row.extra_price ?? (currency === 'ETB' ? station.extra_price : 0) ?? 0),
        };
      }).filter((station) => station.is_active !== false && (station.is_address_pickup
        ? Boolean(currentBooking.trip?.id)
        : Number.isFinite(station.lat) && Number.isFinite(station.lng)));
      
      setStations(normalized);
      const firstFixedStation = normalized.find(station => !station.is_address_pickup);
      if (firstFixedStation) {
        setRegion((previous) => ({
          ...previous,
          latitude: firstFixedStation.lat,
          longitude: firstFixedStation.lng,
        }));
      }
    } catch (error) {
      console.error('Error loading pickup stations:', error);
      showToast({ type: 'error', title: 'Error', message: 'Failed to load pickup stations. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    if (selectedStation && (!selectedStation.is_address_pickup || addressValid)) {
      updateBooking({ pickupStation: selectedStation.is_address_pickup
        ? { ...selectedStation, pickup_address: pickupAddress.trim() }
        : selectedStation });
      navigation.navigateDeprecated('SelectSeats');
    }
  };

  const handleStationSelect = (station) => {
    if (selectedStation?.id !== station.id) setPickupAddress('');
    setSelectedStation(station);
    if (viewMode === 'map') {
      setRegion({
        latitude: station.lat,
        longitude: station.lng,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      });
    }
  };

  const mapCardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: mapCardTranslateY.value }],
    opacity: mapCardOpacity.value,
  }));

  const pickupTime = (station) => (station.pickupTime && station.pickupTime !== 'TBD' ? String(station.pickupTime).slice(0, 5) : 'TBD');
  const mappedStations = stations.filter((station) => !station.is_address_pickup);
  const canContinue = Boolean(selectedStation) && (!selectedStation.is_address_pickup || addressValid);

  const renderPickup = (station) => {
    const selected = selectedStation?.id === station.id;
    const sub = station.is_address_pickup
      ? [station.city, station.address].filter(Boolean).join(' / ')
      : station.address || station.city || '';
    return (
      <Pressable
        key={station.id}
        onPress={() => handleStationSelect(station)}
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        style={[styles.pickupCard, selected && styles.pickupCardSelected]}
      >
        <View style={[styles.pin, selected && styles.pinSelected]}>
          <Ionicons name="location" size={18} color={selected ? C.navy : C.goldDark} />
        </View>
        <View style={styles.pickupText}>
          <TText style={styles.pickupName} numberOfLines={1}>{station.name}</TText>
          {sub ? <TText style={styles.small} numberOfLines={1}>{sub}</TText> : null}
          <TText style={styles.pickupMeta}>
            Pickup at {pickupTime(station)}
            {station.extraPrice > 0 ? ` · +${formatTripPrice(station.extraPrice, currency)}` : ' · Included'}
          </TText>
        </View>
        {selected ? <Ionicons name="checkmark-circle" size={22} color={C.gold} /> : null}
      </Pressable>
    );
  };

  return (
    <View style={styles.flex}>
      <FlowPage
        routeName="SelectPickupStation"
        onBack={() => navigation.goBack()}
        title="Choose a pickup point"
        subtitle="Where should the vehicle collect you? Times are in Addis Ababa time."
        summary={<TripStrip />}
        scroll={viewMode === 'list'}
        footer={<Button label={t('continue') || 'Continue'} iconRight="chevron-forward" onPress={handleContinue} disabled={!canContinue} />}
      >
        {mappedStations.length > 0 && !loading ? (
          <View style={styles.toggle} accessibilityRole="tablist">
            {[['list', 'navigate-outline', 'List'], ['map', 'map-outline', 'Map']].map(([mode, icon, label]) => (
              <Pressable
                key={mode}
                onPress={() => setViewMode(mode)}
                accessibilityRole="tab"
                accessibilityState={{ selected: viewMode === mode }}
                style={[styles.toggleBtn, viewMode === mode && styles.toggleBtnActive]}
              >
                <Ionicons name={icon} size={15} color={viewMode === mode ? C.white : C.navy} />
                <TText style={[styles.toggleText, viewMode === mode && styles.toggleTextActive]}>{label}</TText>
              </Pressable>
            ))}
          </View>
        ) : null}

        {loading ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color={C.gold} />
            <TText style={styles.small}>Loading pickup stations...</TText>
          </View>
        ) : stations.length === 0 ? (
          <EmptyState icon="location-outline" title="No pickup stations" message="This provider has not added pickup stations for this trip yet." />
        ) : viewMode === 'map' && mappedStations.length > 0 ? (
          <View style={[styles.mapContainer, { minHeight: 220 }]}>
            <OsmMapView
              style={styles.map}
              region={region}
              stations={mappedStations}
              selectedStation={selectedStation}
              onMarkerPress={handleStationSelect}
            />
            {selectedStation && !selectedStation.is_address_pickup ? (
              <Animated.View style={[styles.mapCard, mapCardAnimatedStyle]}>
                {renderPickup(selectedStation)}
              </Animated.View>
            ) : null}
          </View>
        ) : (
          <View>{stations.map(renderPickup)}</View>
        )}

        {selectedStation?.is_address_pickup && viewMode === 'list' ? (
          <View style={styles.addressCard}>
            <TText style={styles.addressLabel}>Pickup address in {selectedStation.city}</TText>
            <TextInput
              accessibilityLabel="Pickup address"
              placeholder="Hotel, street address, or nearby landmark"
              placeholderTextColor={C.muted}
              value={pickupAddress}
              onChangeText={setPickupAddress}
              maxLength={240}
              autoComplete="street-address"
              style={styles.input}
            />
          </View>
        ) : null}
      </FlowPage>
    </View>
  );
};

const C = TMA.colors;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  loading: { alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 48 },
  small: { fontSize: 13, lineHeight: 18, color: C.muted },
  toggle: { flexDirection: 'row', gap: 6, padding: 4, marginBottom: 14, borderRadius: 14, backgroundColor: C.white, borderWidth: 1, borderColor: '#eee9df', alignSelf: 'flex-start' },
  toggleBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 10 },
  toggleBtnActive: { backgroundColor: C.navy },
  toggleText: { fontFamily: TMA.fonts.headingBold, fontSize: 12, color: C.navy },
  toggleTextActive: { color: C.white },
  pickupCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, marginBottom: 10, borderWidth: 1.5, borderColor: '#eee9df', borderRadius: 16, backgroundColor: C.white },
  pickupCardSelected: { borderColor: C.gold, backgroundColor: '#fffdf7' },
  pin: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,184,0,0.12)', alignItems: 'center', justifyContent: 'center' },
  pinSelected: { backgroundColor: C.gold },
  pickupText: { flex: 1, minWidth: 0, gap: 2 },
  pickupName: { fontFamily: TMA.fonts.headingBold, fontSize: 15, lineHeight: 20, color: C.navy },
  pickupMeta: { fontFamily: TMA.fonts.bodySemi, fontSize: 13, lineHeight: 17, color: C.goldDark, marginTop: 2 },
  mapContainer: { flex: 1, borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: '#eee9df' },
  map: { flex: 1 },
  mapCard: { position: 'absolute', left: 10, right: 10, bottom: 10 },
  addressCard: { marginTop: 6, padding: 14, borderRadius: 16, borderWidth: 1.5, borderColor: '#eee9df', backgroundColor: C.white, gap: 8 },
  addressLabel: { fontFamily: TMA.fonts.headingBold, fontSize: 13, color: C.navy },
  input: { borderWidth: 1.5, borderColor: '#eee9df', borderRadius: 12, backgroundColor: C.paper, paddingHorizontal: 14, paddingVertical: 12, fontFamily: TMA.fonts.body, fontSize: 14, color: C.navy },
});

export default SelectPickupStationScreen;
