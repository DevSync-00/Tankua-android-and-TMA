// Rules for a pledge on a trip that is collecting interest. They mirror the database
// function express_trip_interest, so the app never offers a pledge it would refuse.

// Same cap as a regular booking: LEAST(8, GREATEST(COALESCE(max_seats, 8), 1)).
export function seatLimit(trip) {
  const max = trip?.max_seats ?? 8;
  return Math.min(8, Math.max(Number(max) || 0, 1));
}

// pickups: [{ id, isAddress }]. Returns the message to show on the button, or null.
export function draftProblem(draft, pickups) {
  if (!pickups?.length) return null;
  const pickup = pickups.find((item) => item.id === draft?.pickupStationId);
  if (!pickup) return 'Choose a pickup point';
  if (pickup.isAddress && String(draft?.pickupAddress || '').trim().length < 5) return 'Enter your pickup address';
  return null;
}

export function draftUnchanged(saved, draft) {
  return Boolean(saved)
    && saved.seats === draft.seats
    && saved.pickupStationId === draft.pickupStationId
    && (saved.pickupAddress || '').trim() === String(draft.pickupAddress || '').trim();
}
