import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { FlowPage, FlowFooter, TText, Button, Counter, InfoNote, TMA } from '../../components/tma';
import TripStrip from '../../components/booking/TripStrip';
import { useLanguage } from '../../contexts/LanguageContext';
import { useBooking } from '../../contexts/BookingContext';
import { formatTripPrice, getTripCurrency } from '../../utils/tripCurrency';

const SelectSeatsScreen = ({ navigation }) => {
  const { t } = useLanguage();
  const { currentBooking, updateBooking } = useBooking();
  const [seats, setSeats] = useState(1);

  const isPrivateTrip = currentBooking.tripType === 'private';
  const currency = getTripCurrency(currentBooking.trip?.currency);
  const pricePerSeat = Number(currentBooking.trip?.price) || 0;

  const handleContinue = () => {
    if (!priced) return;
    updateBooking({ seats });
    navigation.navigateDeprecated(seats > 1 ? 'PassengerDetails' : 'Payment');
  };

  const incrementSeats = () => {
    if (seats < maxSeats) setSeats(seats + 1);
  };

  const decrementSeats = () => {
    if (seats > 1) setSeats(seats - 1);
  };

  const available = Number(currentBooking.trip?.available_seats || 0);
  // Never more seats than the trip has left.
  const maxSeats = available > 0 ? Math.min(10, available) : 10;
  const priced = pricePerSeat > 0;
  const canContinue = priced && seats >= 1;

  return (
    <FlowPage
      routeName="SelectSeats"
      onBack={() => navigation.goBack()}
      title={isPrivateTrip ? 'How many are coming?' : 'How many seats?'}
      subtitle={isPrivateTrip ? 'This is a private trip. Count everyone travelling, including you.' : 'Each traveller needs their own seat.'}
      summary={<TripStrip />}
      footer={(
        <FlowFooter label="Fare so far" value={priced ? formatTripPrice(pricePerSeat * seats, currency) : null} note="Fees shown at review">
          <Button label={t('continue') || 'Continue'} iconRight="chevron-forward" onPress={handleContinue} disabled={!canContinue} />
        </FlowFooter>
      )}
    >
      <View>
          <Counter
            value={seats}
            max={maxSeats}
            unit={seats === 1 ? 'seat' : 'seats'}
            onChange={(next) => (next > seats ? incrementSeats() : decrementSeats())}
          />
          <TText style={styles.caption}>
            {[available ? `${available} ${available === 1 ? 'seat' : 'seats'} left` : null, pricePerSeat > 0 ? `${formatTripPrice(pricePerSeat, currency)} each` : null].filter(Boolean).join(' · ')}
          </TText>
          {seats === maxSeats && available > 0 && available < 10 ? (
            <TText style={styles.limit}>That's every seat left on this departure.</TText>
          ) : null}
      </View>
      {priced ? (
        <InfoNote title="Good to know">Service fees and any pickup surcharge are shown on the review step.</InfoNote>
      ) : (
        <InfoNote icon="alert-circle-outline" title="No price yet">The operator hasn't priced this departure, so it can't be booked. Go back and choose another one.</InfoNote>
      )}
    </FlowPage>
  );
};

const C = TMA.colors;

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  small: { fontSize: 12, color: C.muted },
  art: { alignSelf: 'center', width: 76, height: 76, borderRadius: 24, backgroundColor: 'rgba(255,184,0,0.14)', alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  caption: { textAlign: 'center', fontSize: 14, lineHeight: 19, color: C.muted, marginTop: 12 },
  limit: { textAlign: 'center', fontSize: 13, lineHeight: 18, color: C.goldDark, marginTop: 6 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18, padding: 14, borderRadius: 14, backgroundColor: C.white, borderWidth: 1, borderColor: '#eee9df' },
  total: { fontFamily: TMA.fonts.headingHeavy, fontSize: 17, color: C.navy },
});

export default SelectSeatsScreen;
