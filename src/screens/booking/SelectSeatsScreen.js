import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FlowPage, TText, Button, Choice, Counter, InfoNote, TMA } from '../../components/tma';
import { useLanguage } from '../../contexts/LanguageContext';
import { useBooking } from '../../contexts/BookingContext';
import { formatTripPrice, getTripCurrency } from '../../utils/tripCurrency';

const SelectSeatsScreen = ({ navigation }) => {
  const { t } = useLanguage();
  const { currentBooking, updateBooking } = useBooking();
  const [seats, setSeats] = useState(1);

  const isPrivateTrip = currentBooking.tripType === 'private';
  const currency = getTripCurrency(currentBooking.trip?.currency);
  const pricePerSeat = Number(currentBooking.trip?.price ?? (isPrivateTrip ? 1500 : 500));

  const vehicleTypes = [
    { id: 'sedan', name: 'Sedan', capacity: 4, icon: 'car-outline', price: 0 },
    { id: 'suv', name: 'SUV', capacity: 7, icon: 'car-sport-outline', price: currency === 'ETB' ? 200 : 0 },
    { id: 'van', name: 'Van', capacity: 12, icon: 'bus-outline', price: currency === 'ETB' ? 500 : 0 },
  ];

  const [selectedVehicle, setSelectedVehicle] = useState(null);

  const handleContinue = () => {
    if (isPrivateTrip) {
      if (selectedVehicle) {
        updateBooking({ vehicleType: selectedVehicle, seats: selectedVehicle.capacity });
        if (selectedVehicle.capacity > 1) {
          navigation.navigateDeprecated('PassengerDetails');
        } else {
          navigation.navigateDeprecated('Payment');
        }
      }
    } else {
      updateBooking({ seats });
      if (seats > 1) {
        navigation.navigateDeprecated('PassengerDetails');
      } else {
        navigation.navigateDeprecated('Payment');
      }
    }
  };

  const incrementSeats = () => {
    if (seats < 10) setSeats(seats + 1);
  };

  const decrementSeats = () => {
    if (seats > 1) setSeats(seats - 1);
  };

  const available = Number(currentBooking.trip?.available_seats || 0);
  const canContinue = isPrivateTrip ? Boolean(selectedVehicle) : seats >= 1;

  return (
    <FlowPage
      routeName="SelectSeats"
      onBack={() => navigation.goBack()}
      title={isPrivateTrip ? 'Choose a vehicle' : 'How many seats?'}
      subtitle={isPrivateTrip ? 'Private trips reserve the whole vehicle.' : 'Each traveler needs their own seat.'}
      footer={<Button label={t('continue') || 'Continue'} iconRight="chevron-forward" onPress={handleContinue} disabled={!canContinue} />}
    >
      {isPrivateTrip ? (
        vehicleTypes.map((vehicle) => (
          <Choice key={vehicle.id} selected={selectedVehicle?.id === vehicle.id} onPress={() => setSelectedVehicle(vehicle)}>
            <View style={styles.vehicleRow}>
              <View style={styles.vehicleIcon}>
                <Ionicons name={vehicle.icon} size={20} color={C.goldDark} />
              </View>
              <View style={styles.flex}>
                <TText style={styles.vehicleName}>{vehicle.name}</TText>
                <TText style={styles.small}>
                  Up to {vehicle.capacity} travelers
                  {vehicle.price > 0 ? ` · +${formatTripPrice(vehicle.price, currency)}` : ''}
                </TText>
              </View>
            </View>
          </Choice>
        ))
      ) : (
        <View>
          <View style={styles.art}>
            <Ionicons name="people" size={34} color={C.goldDark} />
          </View>
          <Counter
            value={seats}
            max={10}
            unit={seats === 1 ? 'seat' : 'seats'}
            onChange={(next) => (next > seats ? incrementSeats() : decrementSeats())}
          />
          <TText style={styles.caption}>
            {available ? `${available} currently available · ` : ''}
            {formatTripPrice(pricePerSeat, currency)} each
          </TText>
          <View style={styles.totalRow}>
            <TText style={styles.small}>Estimated fare</TText>
            <TText style={styles.total}>{formatTripPrice(pricePerSeat * seats, currency)}</TText>
          </View>
        </View>
      )}
      <InfoNote title="Good to know">Service fees and any pickup surcharge are shown on the review step.</InfoNote>
    </FlowPage>
  );
};

const C = TMA.colors;

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  small: { fontSize: 12, color: C.muted },
  art: { alignSelf: 'center', width: 76, height: 76, borderRadius: 24, backgroundColor: 'rgba(255,184,0,0.14)', alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  caption: { textAlign: 'center', fontSize: 12, color: C.muted, marginTop: 12 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18, padding: 14, borderRadius: 14, backgroundColor: C.white, borderWidth: 1, borderColor: '#eee9df' },
  total: { fontFamily: TMA.fonts.headingHeavy, fontSize: 17, color: C.navy },
  vehicleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  vehicleIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: 'rgba(255,184,0,0.12)', alignItems: 'center', justifyContent: 'center' },
  vehicleName: { fontFamily: TMA.fonts.headingHeavy, fontSize: 15, color: C.navy },
});

export default SelectSeatsScreen;
