// Reviews belong to a booking: the trip must be finished and paid. Returns the
// newest such booking for this destination (bookings arrive newest first), or null.
export function reviewableBooking(bookings, destinationId) {
  if (!destinationId) return null;
  return (bookings || []).find((b) => b?.destination_id === destinationId
    && b.status === 'completed' && b.payment_status === 'paid') || null;
}
