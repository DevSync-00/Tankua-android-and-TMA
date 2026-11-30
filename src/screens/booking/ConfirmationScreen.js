import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, ScrollView, ActivityIndicator, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CommonActions } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { TText, Button, TMA, imageSource } from '../../components/tma';
import { bookingWhen } from '../../utils/bookingWhen';
import { useLanguage } from '../../contexts/LanguageContext';
import { useBooking } from '../../contexts/BookingContext';
import { useAuth } from '../../contexts/AuthContext';
import { useFeedback } from '../../contexts/FeedbackContext';

const ConfirmationScreen = ({ navigation, route }) => {
  const { t } = useLanguage();
  const { createBooking, resetBooking, currentBooking } = useBooking();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { showToast, alert: customAlert } = useFeedback();
  const [booking, setBooking] = useState(route.params?.booking || null);
  const [loading, setLoading] = useState(!route.params?.booking);

  useEffect(() => {
    if (!route.params?.booking) {
      finalizeBooking();
    }
  }, []);

  const finalizeBooking = async () => {
    try {
      const newBooking = await createBooking(user.id, user);
      setBooking(newBooking);
      setLoading(false);
    } catch (error) {
      if (error.code === 'PROFILE_INCOMPLETE') {
        customAlert({
          title: 'Profile Incomplete',
          message: error.message,
          variant: 'warning',
        }).then(() => navigation.navigateDeprecated('MainTabs', { screen: 'Profile' }));
      } else {
        showToast({ type: 'error', title: 'Error', message: error.message || 'Failed to create booking' });
      }
      setLoading(false);
    }
  };

  const destination = currentBooking.destination;
  const destinationName = booking?.destination_name || destination?.name || 'your destination';
  const image = imageSource(destination);
  const pickup = booking?.pickup_station;
  const departs = bookingWhen(booking);
  const when = departs
    ? departs.date.toLocaleString('en-US', departs.hasTime
      ? { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }
      : { weekday: 'short', month: 'short', day: 'numeric' })
    : null;

  const goHome = () => {
    resetBooking();
    navigation.getParent()?.navigateDeprecated('MainTabs', { screen: 'Home' });
  };

  const viewTicket = () => {
    resetBooking();
    navigation.getParent()?.dispatch(CommonActions.reset({
      index: 1,
      routes: [
        { name: 'MainTabs', params: { screen: 'Trips' } },
        { name: 'Ticket', params: { booking } },
      ],
    }));
  };

  if (loading || !booking) {
    return (
      <View style={[styles.root, styles.center]}>
        <ActivityIndicator size="large" color={C.gold} />
        <TText style={styles.small}>Creating your booking...</TText>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 170 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.orbit}>
          <View style={styles.orbitInner}>
            <Ionicons name="checkmark" size={34} color={C.navy} />
          </View>
        </View>
        <TText variant="eyebrow" style={styles.eyebrow}>BOOKING CONFIRMED</TText>
        <TText variant="h1" style={styles.title}>{`You’re going to\n${destinationName}!`}</TText>
        <TText style={styles.message}>Your trip is reserved. We’ve added your ticket to the Trips tab.</TText>

        <View style={styles.card}>
          {image ? <Image source={image} style={styles.cardImage} /> : <View style={[styles.cardImage, styles.cardImageEmpty]}><Ionicons name="image-outline" size={22} color={C.muted} /></View>}
          <View style={styles.cardBody}>
            <TText style={styles.cardTitle} numberOfLines={1}>{destinationName}</TText>
            {when ? <Detail icon="calendar-outline" text={when} /> : null}
            {pickup ? <Detail icon="location-outline" text={pickup.pickup_address || pickup.name} /> : null}
            <Detail icon="people-outline" text={`${booking.seats} traveler${booking.seats > 1 ? 's' : ''}`} />
          </View>
        </View>
        <TText style={styles.bookingId} numberOfLines={1}>{booking.id}</TText>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 14 }]}>
        <Button label="View ticket" icon="ticket-outline" onPress={viewTicket} />
        <Button label="Back to Home" variant="secondary" onPress={goHome} style={styles.secondary} />
      </View>
    </View>
  );
};

function Detail({ icon, text }) {
  return (
    <View style={styles.detail}>
      <Ionicons name={icon} size={13} color={C.muted} />
      <TText style={styles.detailText} numberOfLines={1}>{text}</TText>
    </View>
  );
}

const C = TMA.colors;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.paper },
  center: { alignItems: 'center', justifyContent: 'center', gap: 12 },
  small: { fontSize: 12, color: C.muted },
  content: { paddingHorizontal: 22, alignItems: 'center' },
  orbit: { width: 112, height: 112, borderRadius: 56, backgroundColor: 'rgba(255,184,0,0.14)', alignItems: 'center', justifyContent: 'center', marginBottom: 22 },
  orbitInner: { width: 72, height: 72, borderRadius: 36, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center', ...TMA.shadow.button },
  eyebrow: { color: C.goldDark, marginBottom: 8 },
  title: { textAlign: 'center' },
  message: { textAlign: 'center', color: C.muted, marginTop: 10, marginBottom: 24, lineHeight: 20 },
  card: { width: '100%', flexDirection: 'row', gap: 12, padding: 12, borderRadius: 18, backgroundColor: C.white, borderWidth: 1, borderColor: '#eee9df', ...TMA.shadow.soft },
  cardImage: { width: 76, height: 76, borderRadius: 14, backgroundColor: C.paper },
  cardImageEmpty: { alignItems: 'center', justifyContent: 'center' },
  cardBody: { flex: 1, minWidth: 0, gap: 4, justifyContent: 'center' },
  cardTitle: { fontFamily: TMA.fonts.headingHeavy, fontSize: 15, color: C.navy },
  detail: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  detailText: { flex: 1, fontSize: 12, color: C.muted },
  bookingId: { marginTop: 12, fontFamily: 'monospace', fontSize: 10, color: C.goldDark },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 18, paddingTop: 12, backgroundColor: 'rgba(255,250,240,0.96)', borderTopWidth: 1, borderTopColor: C.line },
  secondary: { marginTop: 10 },
});

export default ConfirmationScreen;
