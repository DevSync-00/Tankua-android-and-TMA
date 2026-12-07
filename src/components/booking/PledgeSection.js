import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, StyleSheet, TextInput } from 'react-native';
import { TText, Button, Choice, Counter, ProgressBar, TMA } from '../tma';
import { useFeedback } from '../../contexts/FeedbackContext';
import { expressTripInterest, getMyTripInterests, getTripStations } from '../../services/database';
import { formatTripPrice } from '../../utils/tripCurrency';
import { seatLimit, draftProblem, draftUnchanged } from '../../utils/pledgeDraft';

// "Planned departures" on a place's page, as in the Mini App: trips that only run once
// enough seats are pledged. Pledging is free; when the goal is reached the database
// reserves the pledged seats and messages the traveler.
//
// trips: the place's trips (any status); only future collecting_interest ones show.
// onChanged: called after a pledge, so the page can reload its trips (a trip that
// reached its goal becomes bookable).

const C = TMA.colors;

const formatDate = (value) => {
  if (!value || !Number.isFinite(Date.parse(value))) return 'Date to be confirmed';
  return new Date(value).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
};

export default function PledgeSection({ trips, onChanged }) {
  const { showToast } = useFeedback();
  const interestTrips = useMemo(() => (trips || []).filter((trip) => (
    trip.status === 'collecting_interest' && Date.parse(trip.departure_date) > Date.now()
  )), [trips]);
  const idsKey = interestTrips.map((trip) => trip.id).join(',');

  // This traveler's saved pledge per trip, what they are choosing now, each trip's pickup points,
  // and pledge counts returned since the page last loaded.
  const [pledges, setPledges] = useState({});
  const [drafts, setDrafts] = useState({});
  const [pickupsByTrip, setPickupsByTrip] = useState({});
  const [counts, setCounts] = useState({});
  const [pendingId, setPendingId] = useState(null);
  const submitting = useRef(false);

  useEffect(() => {
    const ids = idsKey ? idsKey.split(',') : [];
    if (!ids.length) return undefined;
    let alive = true;
    Promise.all([
      getMyTripInterests(ids).catch((error) => {
        console.error('Error loading trip interests:', error);
        return null;
      }),
      Promise.all(ids.map((id) => getTripStations(id).catch(() => []))),
    ]).then(([mine, pickupLists]) => {
      if (!alive) return;
      if (mine) setPledges((previous) => ({ ...previous, ...mine }));
      setPickupsByTrip(Object.fromEntries(ids.map((id, index) => [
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
    });
    return () => { alive = false; };
  }, [idsKey]);

  if (!interestTrips.length) return null;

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

  const pledge = async (trip) => {
    const draft = draftFor(trip);
    const pickups = pickupsByTrip[trip.id] || [];
    if (submitting.current || draftUnchanged(pledges[trip.id], draft) || draftProblem(draft, pickups)) return;

    submitting.current = true;
    setPendingId(trip.id);
    try {
      const wasPledged = pledges[trip.id] != null;
      const pickup = pickups.find((item) => item.id === draft.pickupStationId);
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
      if (result.interest_count != null) setCounts((previous) => ({ ...previous, [trip.id]: result.interest_count }));

      const seatWord = `${result.seats} ${result.seats === 1 ? 'seat' : 'seats'}`;
      if (result.reservation_result === 'reserved') {
        showToast({ type: 'success', title: 'Your seats are reserved', message: `Your pledge reached the group goal. Your ${seatWord} ${result.seats === 1 ? 'is' : 'are'} held for you in My Trips.` });
      } else if ((result.status === 'upcoming' || result.status === 'active') && Date.parse(trip.departure_date) > Date.now()) {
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
      onChanged?.();
    } catch (error) {
      console.error('Error expressing trip interest:', error);
      const message = /pickup|address|seats|sign in/i.test(error?.message || '') ? error.message : 'Pull down to refresh, then try again.';
      showToast({ type: 'error', title: 'Pledge not saved', message });
    } finally {
      submitting.current = false;
      setPendingId(null);
    }
  };

  const renderCard = (trip) => {
    const saved = pledges[trip.id];
    const draft = draftFor(trip);
    const pickups = pickupsByTrip[trip.id] || [];
    const chosen = pickups.find((item) => item.id === draft.pickupStationId);
    const problem = draftProblem(draft, pickups);
    const unchanged = draftUnchanged(saved, draft);
    const seats = draft.seats;
    const seatWord = `${seats} ${seats === 1 ? 'seat' : 'seats'}`;
    const goal = trip.minimum_interest || 0;
    const count = counts[trip.id] ?? trip.interest_count ?? 0;
    const busy = pendingId !== null;

    return (
      <View key={trip.id} style={styles.card}>
        <TText style={styles.eyebrow}>Planned departure</TText>
        <TText style={styles.provider} numberOfLines={1}>{trip.providers?.name || 'Travel provider'}</TText>
        <TText style={styles.small}>
          {formatDate(trip.departure_date || trip.date)}
          {trip.price != null ? ` · ${formatTripPrice(trip.price, trip.currency)} per person` : ''}
        </TText>
        {trip.summary ? <TText style={[styles.body, styles.gapTop]}>{trip.summary}</TText> : null}
        {goal > 0 ? (
          <View style={styles.progress} accessible accessibilityLabel={`${count} of ${goal} seats pledged`}>
            <ProgressBar value={Math.min(1, count / goal)} />
            <TText style={styles.small}>{count} of {goal} seats pledged{goal > count ? ` · ${goal - count} to go` : ''}</TText>
          </View>
        ) : null}
        <View style={styles.gapTop}>
          <Counter
            value={seats}
            max={seatLimit(trip)}
            unit={seats === 1 ? 'seat' : 'seats'}
            disabled={busy}
            onChange={(next) => updateDraft(trip, { seats: Math.min(seatLimit(trip), Math.max(1, next)) })}
          />
        </View>
        {pickups.length > 0 ? (
          <View style={styles.gapTop} accessibilityRole="radiogroup" accessibilityLabel="Pickup point">
            <TText style={[styles.eyebrow, styles.gapBottom]}>Pickup point</TText>
            {pickups.map((pickup) => (
              <Choice
                key={pickup.id}
                selected={pickup.id === draft.pickupStationId}
                disabled={busy}
                onPress={() => updateDraft(trip, { pickupStationId: pickup.id })}
                style={styles.choice}
              >
                <TText style={styles.choiceTitle} numberOfLines={1}>{pickup.name}</TText>
                <TText style={styles.small}>
                  {pickup.time ? `${pickup.time.slice(0, 5)} EAT` : 'Time to be confirmed'}
                  {pickup.extraPrice > 0 ? ` · +${formatTripPrice(pickup.extraPrice, trip.currency)}` : ''}
                </TText>
              </Choice>
            ))}
            {chosen?.isAddress ? (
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
          {saved?.bookingId
            ? 'Your seats are reserved. See My Trips.'
            : 'When the goal is reached, we reserve your seats automatically. You pay only once the trip is confirmed.'}
        </TText>
        <Button
          style={styles.gapTop}
          variant="secondary"
          icon="hand-left-outline"
          label={problem && !unchanged
            ? problem
            : saved == null
              ? `Pledge ${seatWord}`
              : unchanged
                ? `${saved.seats} ${saved.seats === 1 ? 'seat' : 'seats'} pledged`
                : 'Update pledge'}
          onPress={() => pledge(trip)}
          disabled={busy || unchanged || Boolean(problem)}
          loading={pendingId === trip.id}
        />
      </View>
    );
  };

  return (
    <View style={styles.section}>
      <TText style={styles.title}>Planned departures</TText>
      <TText style={[styles.small, styles.gapBottom]}>
        Reservations open once enough seats are pledged. Pledging is free, and we'll message you when it happens.
      </TText>
      {interestTrips.map(renderCard)}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 24 },
  title: { fontFamily: TMA.fonts.headingHeavy, fontSize: 20, lineHeight: 25, color: C.navy, marginBottom: 4 },
  card: { padding: 14, marginBottom: 12, borderWidth: 1, borderColor: C.line, borderRadius: 20, borderCurve: 'continuous', backgroundColor: C.paper },
  eyebrow: { fontFamily: TMA.fonts.bodySemi, fontSize: 12, lineHeight: 16, color: C.goldDark },
  provider: { fontFamily: TMA.fonts.headingHeavy, fontSize: 16, lineHeight: 21, color: C.navy, marginTop: 1 },
  small: { fontSize: 12, lineHeight: 16, color: C.muted },
  body: { fontSize: 14, lineHeight: 20, color: C.navy },
  progress: { marginTop: 12, gap: 6 },
  gapTop: { marginTop: 12 },
  gapBottom: { marginBottom: 8 },
  choice: { minHeight: 56 },
  choiceTitle: { fontFamily: TMA.fonts.headingBold, fontSize: 15, lineHeight: 20, color: C.navy },
  input: { marginTop: 4, borderWidth: 1.5, borderColor: C.line, borderRadius: 14, backgroundColor: C.white, paddingHorizontal: 14, paddingVertical: 12, fontFamily: TMA.fonts.body, fontSize: 15, color: C.navy },
});
