// Where tapping a trip notification should take the traveler. The database writes these
// events (see notify_trip_milestones): the goal was reached, payment opened, the trip
// opened for booking. Returns null for anything else, which keeps the old behavior.
export function notificationTarget(data) {
  let info = data;
  if (typeof info === 'string') {
    try { info = JSON.parse(info); } catch { return null; }
  }
  if (!info || typeof info !== 'object') return null;

  const tripId = typeof info.trip_id === 'string' ? info.trip_id : null;
  const bookingId = typeof info.booking_id === 'string' ? info.booking_id : null;

  switch (info.event) {
    case 'payment_open':
      return bookingId ? { kind: 'payment', bookingId } : null;
    case 'interest_goal_reached':
      if (info.reservation === 'reserved') return { kind: 'trips' };
      return tripId ? { kind: 'trip', tripId } : null;
    case 'trip_open':
      return tripId ? { kind: 'trip', tripId } : null;
    default:
      return null;
  }
}
