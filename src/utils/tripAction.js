// What the main button on a destination should offer, from the trips it has. Mirrors the
// Mini App: a button only when there is something to book, and a pledge for trips that are
// still collecting interest. The same "bookable" rule as the SelectTrip screen.
export function tripAction(trips, now = Date.now()) {
  const upcoming = (trip) => Date.parse(trip?.departure_date) > now;
  const list = Array.isArray(trips) ? trips : [];
  if (list.some((trip) => (trip.status === 'upcoming' || trip.status === 'active') && upcoming(trip))) {
    return { kind: 'book', label: 'View bookable trips', needsProfile: true };
  }
  if (list.some((trip) => trip.status === 'collecting_interest' && upcoming(trip))) {
    // No button: the pledge cards sit on the place's page, as in the Mini App. Pledging
    // is free and only needs a signed-in traveler, so no profile check.
    return { kind: 'pledge', label: null, needsProfile: false };
  }
  return { kind: 'none', label: null, needsProfile: false };
}
