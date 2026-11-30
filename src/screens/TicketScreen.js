import React, { useRef, useState } from 'react';
import { View, StyleSheet, Pressable, useWindowDimensions } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useFeedback } from '../contexts/FeedbackContext';
import { FlowPage, TicketCard, TText, Button, InfoNote, TMA } from '../components/tma';
import { getInstantCachedDestinations } from '../services/destinationCache';
import { getBookingDisplay } from '../utils/bookingDisplay';
import { bookingWhen } from '../utils/bookingWhen';
import { formatTripPrice } from '../utils/tripCurrency';
import { shareTicketAsImage } from '../utils/shareTicketImage';

const C = TMA.colors;

// Mini App `TicketView`: ticket card with destination photo, QR and trip details.
const TicketScreen = ({ route, navigation }) => {
  const { booking } = route.params || {};
  const { width } = useWindowDimensions();
  const receipt = ['completed', 'cancelled'].includes(booking?.status) || Date.parse(booking?.trip?.departure_date) <= Date.now();
  const cancellable = !receipt && booking?.status === 'confirmed' && booking?.payment_status === 'paid'
    && ['upcoming', 'active'].includes(booking?.trip?.status);
  const { showToast } = useFeedback();
  const ticketRef = useRef(null);
  const [sharing, setSharing] = useState(false);

  const display = getBookingDisplay(booking);
  const destination = getInstantCachedDestinations().find((d) => d.id === booking?.destination_id);
  const departs = bookingWhen(booking);
  const day = departs ? departs.date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : '—';
  const time = departs?.hasTime ? departs.date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '—';
  const pickupAt = display.pickupTime && display.pickupTime !== 'TBD' ? String(display.pickupTime).slice(0, 5) : null;
  const qrSize = Math.min(Math.round(width - 150), 180);
  const statusLabel = receipt
    ? (booking?.status === 'cancelled' ? 'Cancelled' : 'Completed')
    : booking?.payment_status === 'paid' ? 'Confirmed' : 'Pending';

  const handleShare = async () => {
    try {
      setSharing(true);
      await new Promise((resolve) => setTimeout(resolve, 300));
      await shareTicketAsImage(ticketRef);
    } catch (error) {
      showToast({ type: 'error', title: 'Share failed', message: error.message || 'Could not share ticket image.' });
    } finally {
      setSharing(false);
    }
  };

  return (
    <FlowPage
      onBack={() => navigation.goBack()}
      headerTitle={receipt ? 'Trip receipt' : 'Your ticket'}
      footer={(
        <View style={styles.footer}>
          {booking?.status === 'completed' && booking.payment_status === 'paid' ? (
            <>
              <Button label="See it in your passport" variant="gold" icon="book-outline" onPress={() => navigation.navigate('Passport')} />
              <Button label="Rate your trip" variant="secondary" icon="star-outline" onPress={() => navigation.navigateDeprecated('Review', { booking })} />
            </>
          ) : null}
          <Button
            label={sharing ? 'Preparing image...' : receipt ? 'Share receipt' : 'Share ticket'}
            icon="share-outline"
            onPress={handleShare}
            loading={sharing}
          />
          {cancellable ? (
            <View style={styles.manageRow}>
              <Pressable onPress={() => navigation.navigateDeprecated('ManageBooking', { booking })} accessibilityRole="button" hitSlop={8}>
                <TText style={styles.manageLink}>Change booking</TText>
              </Pressable>
              <Pressable onPress={() => navigation.navigateDeprecated('CancelBooking', { booking })} accessibilityRole="button" hitSlop={8}>
                <TText style={styles.cancelLink}>Cancel booking</TText>
              </Pressable>
            </View>
          ) : null}
        </View>
      )}
    >
      <TicketCard
        ref={ticketRef}
        status={statusLabel}
        destination={display.destinationName}
        image={destination}
        subtitle={receipt ? 'Trip receipt' : 'Show this ticket at pickup'}
        rows={[
          [{ label: 'Date', value: day }, { label: 'Departs', value: time }],
          [{ label: 'Pickup', value: display.stationName }, { label: 'Pickup at', value: pickupAt || time }],
          [{ label: 'Seats', value: String(display.seats) }, { label: 'Status', value: statusLabel }],
          [{ label: 'Booking', value: String(booking?.id || '—'), mono: true }, { label: receipt ? 'Paid' : 'Total', value: formatTripPrice(display.totalPrice, booking?.currency) }],
        ]}
      >
        {!receipt ? (
          <View style={styles.qrBlock}>
            <View style={styles.qrFrame}>
              <QRCode value={display.qrCode} size={qrSize} backgroundColor={C.white} color={C.navy} />
            </View>
            <TText style={styles.qrCode} numberOfLines={1}>{display.qrCode}</TText>
          </View>
        ) : null}
      </TicketCard>
      {!receipt ? (
        <InfoNote title="Before you travel">Arrive 15 minutes early, keep your phone charged and bring a valid ID.</InfoNote>
      ) : null}
    </FlowPage>
  );
};

const styles = StyleSheet.create({
  footer: { gap: 10 },
  manageRow: { flexDirection: 'row', justifyContent: 'center', gap: 28, paddingTop: 2 },
  manageLink: { fontFamily: TMA.fonts.headingBold, fontSize: 13, color: C.navy },
  cancelLink: { fontFamily: TMA.fonts.headingBold, fontSize: 13, color: C.coral },
  qrBlock: { alignItems: 'center', paddingTop: 18, marginTop: 4, borderTopWidth: 1, borderStyle: 'dashed', borderTopColor: 'rgba(15,35,55,0.15)' },
  qrFrame: { padding: 12, borderRadius: 16, backgroundColor: C.white, borderWidth: 1, borderColor: C.line },
  qrCode: { marginTop: 10, fontFamily: 'monospace', fontSize: 11, color: C.muted },
});

export default TicketScreen;
