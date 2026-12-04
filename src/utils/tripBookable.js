// Why a departure can't be booked, or null when it can. A trip must be open, still in
// the future, and priced by its operator: the app never fills in a price of its own.
// Kept free of imports so Node tests can load it.
export function tripBookingProblem(trip, now = Date.now()) {
  if (!trip || !['upcoming', 'active'].includes(trip.status)) return 'closed';
  const departure = Date.parse(trip.departure_date);
  if (!Number.isFinite(departure) || departure <= now) return 'departed';
  const price = Number(trip.price);
  if (!Number.isFinite(price) || price <= 0) return 'no-price';
  return null;
}
