// Which tab a booking belongs in, and which booking is the traveller's next trip.
// Shared by Trips and Home. Kept free of imports so Node tests can load it.

export function bookingEndTime(booking) {
  const trip = booking.trip;
  const departure = Date.parse(trip?.departure_date);
  const revised = Date.parse(trip?.revised_end_at);
  const returning = Date.parse(trip?.return_date);
  if (Number.isFinite(revised)) return revised;
  if (returning > departure) return returning;
  if (Number.isFinite(departure)) return departure + (trip?.duration_minutes || 0) * 60000;
  return Date.parse(booking.date ? booking.date + 'T23:59:59+03:00' : '');
}

export function bookingTab(booking, now = Date.now()) {
  if (booking.status === 'cancelled' || booking.trip?.status === 'cancelled') return 'cancelled';
  if (booking.status === 'completed' || bookingEndTime(booking) <= now) return 'completed';
  return 'upcoming';
}

const startTime = (booking) => {
  const departure = Date.parse(booking.trip?.departure_date);
  if (Number.isFinite(departure)) return departure;
  const day = Date.parse(booking.date ? booking.date + 'T00:00:00+03:00' : '');
  return Number.isFinite(day) ? day : Infinity;
};

// The soonest upcoming booking, or null.
export function nextTrip(bookings, now = Date.now()) {
  const upcoming = (bookings || []).filter((b) => bookingTab(b, now) === 'upcoming');
  upcoming.sort((a, b) => startTime(a) - startTime(b));
  return upcoming[0] || null;
}

// "Today", "Tomorrow" or "In N days", counted in Addis Ababa calendar days (UTC+3, no DST).
const ADDIS_OFFSET = 3 * 3600 * 1000;
const addisDay = (t) => Math.floor((t + ADDIS_OFFSET) / 86400000);

export function countdownLabel(departure, now = Date.now()) {
  if (!Number.isFinite(departure)) return null;
  const days = addisDay(departure) - addisDay(now);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `In ${days} days`;
}
