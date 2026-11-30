// When a booking departs. Bookings fetched without the trip join only carry `date`,
// a SQL DATE ('YYYY-MM-DD'); parse it as a local calendar day with no time, so it is
// neither shown as a made-up time nor shifted a day west of UTC.
// Keep this module free of imports so Node tests can load it directly.
export function bookingWhen(booking) {
  const departure = booking?.trip?.departure_date;
  if (departure && Number.isFinite(Date.parse(departure))) {
    return { date: new Date(departure), hasTime: true };
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(booking?.date || '');
  if (!match) return null;
  return { date: new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])), hasTime: false };
}
