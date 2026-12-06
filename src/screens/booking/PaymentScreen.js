import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FlowPage, TText, Button, InfoNote, TMA } from '../../components/tma';
import { useLanguage } from '../../contexts/LanguageContext';
import { useBooking } from '../../contexts/BookingContext';
import { useAuth } from '../../contexts/AuthContext';
import { useFeedback } from '../../contexts/FeedbackContext';
import { startChapaPayment, verifyChapaPayment } from '../../services/payment';
import {
  BOOKING_WITH_TRIP,
  canPayForTrip,
  getBookingForPayment,
  getTimeRemaining,
  isBookingValid,
  verifyBookingBeforePayment,
} from '../../services/bookingService';
import { supabase } from '../../config/supabase';
import PaymentWebView from '../../components/PaymentWebView';
import { formatTripPrice, getTripCurrency } from '../../utils/tripCurrency';

const PaymentScreen = ({ navigation, route }) => {
  const { t } = useLanguage();
  const { currentBooking, calculateTotalPrice, createBooking } = useBooking();
  const { user } = useAuth();
  const { showToast, confirm, alert: customAlert } = useFeedback();
  const bookingIdToPay = route.params?.bookingId;
  const tripId = currentBooking.trip?.id;
  const [initializing, setInitializing] = useState(true);
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [checkoutVisible, setCheckoutVisible] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState(null);
  const [pendingPayment, setPendingPayment] = useState(null);
  const [booking, setBooking] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const submitting = useRef(false);
  const bookingRequest = useRef(null);

  const canPay = !initializing && isBookingValid(booking);
  const estimate = booking ? null : calculateTotalPrice();
  const unpriced = !initializing && !booking && !estimate;
  const canReserve = !initializing && !booking && !unpriced && trip?.status === 'upcoming';
  const deadline = booking?.payment_deadline;
  const bookingExpired = booking?.payment_status === 'pending' && Date.parse(deadline) <= Date.now();
  const awaitingActivation = booking?.payment_status === 'pending'
    && booking.status === 'confirmed' && booking.trip?.status === 'upcoming';
  const seats = booking?.seats ?? currentBooking.seats;
  const pickup = booking?.pickup_station ?? currentBooking.pickupStation;
  const pickupFee = Number(pickup?.extraPrice ?? pickup?.extra_price ?? 0);
  const price = booking ? {
    basePrice: booking.base_price ?? Number(booking.total_price) - Number(booking.service_fee),
    serviceFee: booking.service_fee ?? 0,
    total: booking.total_price,
  } : (estimate || { basePrice: 0, serviceFee: 0, total: 0 });
  const totalPrice = price.total;
  const currency = getTripCurrency(booking?.currency ?? currentBooking.trip?.currency);

  const viewTrips = () => navigation.getParent()?.navigateDeprecated('MainTabs', { screen: 'Trips' });

  const showBookingError = (error) => {
    if (error.code === 'PROFILE_INCOMPLETE') {
      confirm({
        title: 'Profile Incomplete',
        message: error.message,
        confirmText: 'Update Profile',
        cancelText: 'Cancel',
      }).then((ok) => {
        if (ok) navigation.navigateDeprecated('MainTabs', { screen: 'Profile' });
      });
    } else {
      showToast({ type: 'error', title: 'Booking unavailable', message: error.message || 'Please try again.' });
    }
  };

  useEffect(() => {
    let isMounted = true;
    setInitializing(true);
    setBooking(null);
    setTrip(null);

    const initializeBooking = async () => {
      try {
        if (!user) return;
        if (!isMounted) return;

        if (bookingIdToPay) {
          const existingBooking = await getBookingForPayment(bookingIdToPay);
          if (isMounted) setBooking(existingBooking);
          return;
        }

        if (!tripId) throw new Error('Select a trip to continue.');
        const { data: latestTrip, error } = await supabase
          .from('trips')
          .select('status, departure_date')
          .eq('id', tripId)
          .single();
        if (error) throw error;
        if (!isMounted) return;

        if (canPayForTrip(latestTrip)) {
          const requestKey = user.id + ':' + tripId;
          if (bookingRequest.current?.key !== requestKey) {
            bookingRequest.current = { key: requestKey, result: createBooking(user.id, user) };
          }
          const newBooking = await bookingRequest.current.result;
          if (isMounted) setBooking(newBooking);
        } else if (latestTrip.status === 'upcoming' && Date.parse(latestTrip.departure_date) > Date.now()) {
          setTrip(latestTrip);
        } else {
          throw new Error('This trip is currently closed for booking.');
        }
      } catch (error) {
        if (isMounted) showBookingError(error);
      } finally {
        if (isMounted) setInitializing(false);
      }
    };

    initializeBooking();
    return () => { isMounted = false; };
  }, [bookingIdToPay, tripId, user?.id]);

  useEffect(() => {
    if (!deadline || !canPay) return;
    const update = () => setTimeRemaining(getTimeRemaining(deadline));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [deadline, canPay]);

  const handleReservation = async () => {
    if (submitting.current || !canReserve) return;
    submitting.current = true;
    setLoading(true);
    try {
      const reservation = await createBooking(user.id, user);
      setBooking(reservation);
      showToast({
        type: 'success',
        title: 'Seats reserved',
        message: isBookingValid(reservation)
          ? 'You can complete payment in My Trips.'
          : 'You can pay from My Trips once the trip is active.',
      });
      viewTrips();
    } catch (error) {
      showBookingError(error);
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (submitting.current || !canPay) return;

    submitting.current = true;
    setLoading(true);

    try {
      const verification = await verifyBookingBeforePayment(booking.id);
      if (!verification.valid) {
        customAlert({
          title: 'Payment unavailable',
          message: verification.reason,
          variant: 'warning',
        }).then(viewTrips);
        return;
      }

      const bookingId = verification.booking.id;
      const { checkoutUrl: url, transactionRef } = await startChapaPayment(bookingId);
      if (!url) throw new Error('Failed to initiate payment');

      setPendingPayment({ txRef: transactionRef, bookingId });
      setCheckoutUrl(url);
      setCheckoutVisible(true);
    } catch (error) {
      console.error('Payment error:', error);
      let errorMessage = error.message || 'Failed to process payment. Please try again.';

      if (errorMessage.includes('not configured')) {
        errorMessage = 'Payment gateway is not configured. Please contact support.';
      }

      showToast({ type: 'error', title: 'Payment Error', message: errorMessage });
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  const handleCheckoutSuccess = () => {
    setCheckoutVisible(false);
    if (pendingPayment) {
      verifyPaymentStatus(pendingPayment);
    }
  };

  const handleCheckoutCancel = () => {
    setCheckoutVisible(false);
    setLoading(false);
    setPaymentProcessing(false);
  };

  const verifyPaymentStatus = async (payment) => {
    const { txRef, bookingId } = payment;
    setLoading(true);
    setPaymentProcessing(true);
    try {
      // The server verifies amount, currency and tx_ref with Chapa and marks the booking paid.
      const verificationResult = await verifyChapaPayment(txRef);

      if (verificationResult.paid) {
        const { data: updatedBooking, error: fetchError } = await supabase
          .from('bookings')
          .select(BOOKING_WITH_TRIP)
          .eq('id', bookingId)
          .single();

        if (fetchError) throw fetchError;

        setBooking(updatedBooking);
        setLoading(false);
        setPaymentProcessing(false);
        customAlert({
          title: 'Success',
          message: updatedBooking.status === 'cancelled' ? 'Payment verified and sent for refund review.' : 'Payment verified successfully!',
          variant: 'info',
        }).then(() => updatedBooking.status === 'cancelled' ? viewTrips() : navigation.navigateDeprecated('Confirmation', { booking: updatedBooking }));
      } else {
        confirm({
          title: 'Payment Pending',
          message: 'Your payment is being processed. We will notify you once it is confirmed.',
          confirmText: 'Check Again',
          cancelText: 'OK',
          variant: 'info',
        }).then((checkAgain) => {
          if (checkAgain) {
            verifyPaymentStatus(payment);
          } else {
            setLoading(false);
            setPaymentProcessing(false);
            navigation.navigateDeprecated('MainTabs', { screen: 'Trips' });
          }
        });
      }
    } catch (error) {
      console.error('Verification error:', error);
      showToast({
        type: 'error',
        title: 'Verification Error',
        message: 'Unable to verify payment. Please contact support if payment was deducted.',
      });
      setLoading(false);
      setPaymentProcessing(false);
    }
  };

  const urgent = timeRemaining != null && timeRemaining.totalSeconds < 600;
  const clock = timeRemaining && !timeRemaining.isExpired
    ? [timeRemaining.hours, timeRemaining.minutes, timeRemaining.seconds].map((n) => String(n).padStart(2, '0')).join(':')
    : null;
  const destinationName = booking?.destination_name || currentBooking.destination?.name;

  const footer = initializing ? null : (
    <View style={styles.footerInner}>
      {canPay || canReserve ? (
        <View style={styles.footerTotal}>
          <TText style={styles.small}>{canPay ? 'Total due' : 'Trip total'}</TText>
          <TText style={styles.footerAmount}>{formatTripPrice(totalPrice, currency)}</TText>
        </View>
      ) : null}
      <Button
        style={styles.footerButton}
        label={canPay
          ? (paymentProcessing ? 'Verifying payment…' : 'Pay with Chapa')
          : (canReserve ? 'Reserve seats' : 'View My Trips')}
        icon={canPay ? 'lock-closed-outline' : 'calendar-outline'}
        onPress={canPay ? handlePayment : canReserve ? handleReservation : viewTrips}
        disabled={loading || checkoutVisible}
        loading={loading}
      />
    </View>
  );

  return (
    <View style={styles.flex}>
      <FlowPage
        routeName="Payment"
        onBack={() => navigation.goBack()}
        title="Review booking"
        subtitle={canPay ? 'Check the details, then pay securely with Chapa.' : 'Check the details before you continue.'}
        footer={footer}
      >
        {initializing ? <ActivityIndicator color={C.gold} style={styles.spinner} /> : null}

        {canReserve || awaitingActivation ? (
          <View style={styles.notice}>
            <TText style={styles.noticeTitle}>{canReserve ? 'Booking is open' : 'Seats reserved'}</TText>
            <TText style={styles.small}>Payment opens in My Trips once the provider activates this trip.</TText>
          </View>
        ) : null}

        {unpriced ? (
          <View style={styles.notice}>
            <TText style={styles.noticeTitle}>This departure has no price yet</TText>
            <TText style={styles.small}>The operator hasn't set a price, so it can't be booked. Go back and choose another departure.</TText>
          </View>
        ) : null}

        {!initializing && !unpriced && !canPay && !canReserve && !awaitingActivation && !bookingExpired ? (
          <View style={styles.notice}>
            <TText style={styles.noticeTitle}>{booking?.payment_status === 'paid' ? 'Payment complete' : 'Booking unavailable'}</TText>
          </View>
        ) : null}

        {canPay ? (
          <View style={[styles.timer, urgent && styles.timerUrgent]}>
            <Ionicons name="time-outline" size={16} color={urgent ? C.coral : C.navy} />
            <TText style={[styles.timerText, urgent && styles.timerTextUrgent]}>
              {urgent ? 'Complete payment now' : 'Seats held for'}
            </TText>
            {clock ? <TText style={[styles.clock, urgent && styles.timerTextUrgent]}>{clock}</TText> : null}
          </View>
        ) : null}

        {bookingExpired ? (
          <View style={[styles.notice, styles.noticeError]}>
            <Ionicons name="close-circle-outline" size={20} color={C.coral} />
            <TText style={[styles.small, styles.flex]}>Your reservation has expired. Go back to Home to choose another trip.</TText>
          </View>
        ) : null}

        {canPay || canReserve ? (
          <View style={styles.review}>
            {destinationName ? (
              <View style={styles.reviewHead}>
                <TText style={styles.eyebrow}>Destination</TText>
                <TText style={styles.reviewTitle} numberOfLines={2}>{destinationName}</TText>
                {pickup?.name ? (
                  <View style={styles.pickupRow}>
                    <Ionicons name="location-outline" size={13} color={C.muted} />
                    <TText style={[styles.small, styles.flex]} numberOfLines={1}>{pickup.pickup_address || pickup.name}</TText>
                  </View>
                ) : null}
              </View>
            ) : null}
            <Row label={`Fare (${seats} ${seats === 1 ? 'seat' : 'seats'})`} value={formatTripPrice(Number(price.basePrice) - pickupFee, currency)} />
            {pickupFee > 0 ? <Row label="Pickup add-on" value={`+ ${formatTripPrice(pickupFee, currency)}`} /> : null}
            <Row label="Service fee (5%)" value={`+ ${formatTripPrice(price.serviceFee, currency)}`} />
            <View style={styles.dashed} />
            <Row label={canPay ? 'Total due' : 'Trip total'} value={formatTripPrice(totalPrice, currency)} strong />
          </View>
        ) : null}

        {canPay ? (
          <View style={styles.method}>
            <View style={styles.methodIcon}><Ionicons name="card-outline" size={20} color={C.navy} /></View>
            <View style={styles.flex}>
              <TText style={styles.methodName}>{t('chapa') || 'Chapa Pay'}</TText>
              <TText style={styles.small}>{currency === 'USD' ? 'US dollar checkout' : 'Telebirr, CBE Birr, card or bank'}</TText>
            </View>
            <Ionicons name="checkmark-circle" size={22} color={C.gold} />
          </View>
        ) : null}

        {canPay ? (
          <InfoNote icon="shield-checkmark-outline" title="Secure checkout">Payment is processed by Chapa. Tankua never sees your card or wallet details.</InfoNote>
        ) : null}
      </FlowPage>

      <PaymentWebView
        visible={checkoutVisible}
        checkoutUrl={checkoutUrl}
        providerName="Chapa"
        onSuccess={handleCheckoutSuccess}
        onCancel={handleCheckoutCancel}
        onError={(message) => {
          setCheckoutVisible(false);
          setLoading(false);
          setPaymentProcessing(false);
          showToast({ type: 'error', title: 'Payment Error', message: message || 'Could not complete checkout.' });
        }}
      />
    </View>
  );
};

function Row({ label, value, strong }) {
  return (
    <View style={styles.row}>
      <TText style={strong ? styles.rowStrongLabel : styles.rowLabel}>{label}</TText>
      <TText style={strong ? styles.rowStrongValue : styles.rowValue}>{value}</TText>
    </View>
  );
}

const C = TMA.colors;

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  spinner: { marginVertical: 24 },
  small: { fontSize: 12, color: C.muted },
  eyebrow: { fontFamily: TMA.fonts.bodySemi, fontSize: 12, lineHeight: 16, color: C.goldDark },
  notice: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, padding: 14, marginBottom: 12, borderRadius: 14, backgroundColor: C.white, borderWidth: 1, borderColor: '#eee9df' },
  noticeError: { borderColor: 'rgba(255,107,107,0.4)', backgroundColor: 'rgba(255,107,107,0.06)' },
  noticeTitle: { fontFamily: TMA.fonts.headingHeavy, fontSize: 14, color: C.navy, width: '100%' },
  timer: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, marginBottom: 12, borderRadius: 14, backgroundColor: 'rgba(255,184,0,0.12)' },
  timerUrgent: { backgroundColor: 'rgba(255,107,107,0.1)' },
  timerText: { flex: 1, fontFamily: TMA.fonts.headingBold, fontSize: 13, color: C.navy },
  timerTextUrgent: { color: C.coral },
  clock: { fontFamily: TMA.fonts.headingHeavy, fontSize: 15, color: C.navy, fontVariant: ['tabular-nums'] },
  review: { padding: 16, borderRadius: 18, backgroundColor: C.white, borderWidth: 1.5, borderColor: '#eee9df', ...TMA.shadow.soft },
  reviewHead: { paddingBottom: 12, marginBottom: 6, borderBottomWidth: 1, borderBottomColor: C.line, gap: 3 },
  reviewTitle: { fontFamily: TMA.fonts.headingHeavy, fontSize: 18, color: C.navy },
  pickupRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingVertical: 7 },
  rowLabel: { flex: 1, fontSize: 13, color: C.muted },
  rowValue: { fontFamily: TMA.fonts.headingBold, fontSize: 13, color: C.navy },
  rowStrongLabel: { flex: 1, fontFamily: TMA.fonts.headingHeavy, fontSize: 15, color: C.navy },
  rowStrongValue: { fontFamily: TMA.fonts.headingHeavy, fontSize: 18, color: C.navy },
  dashed: { borderTopWidth: 1, borderStyle: 'dashed', borderTopColor: 'rgba(15,35,55,0.2)', marginVertical: 6 },
  method: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, marginTop: 12, borderRadius: 16, borderWidth: 1.5, borderColor: C.gold, backgroundColor: '#fffdf7' },
  methodIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: C.paper, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  methodName: { fontFamily: TMA.fonts.headingHeavy, fontSize: 14, color: C.navy },
  footerInner: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  footerTotal: { gap: 1 },
  footerAmount: { fontFamily: TMA.fonts.headingHeavy, fontSize: 17, color: C.navy },
  footerButton: { flex: 1, width: undefined },
});

export default PaymentScreen;
