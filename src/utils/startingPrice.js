// The "from" price for a destination: the cheapest bookable trip. Destinations carry no
// price of their own, so with no priced trips there is no starting price to show.
export function startingPrice(trips) {
  let best = null;
  for (const trip of trips || []) {
    const amount = Number(trip?.price);
    if (!Number.isFinite(amount) || amount <= 0) continue;
    if (!best || amount < best.amount) best = { amount, currency: trip.currency || 'ETB' };
  }
  return best;
}

export function formatStartingPrice(price) {
  if (!price) return null;
  return `${price.currency} ${price.amount.toLocaleString('en-US')}`;
}
