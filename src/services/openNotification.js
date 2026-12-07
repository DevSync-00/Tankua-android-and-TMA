import { notificationTarget } from '../utils/notificationTarget';
import { getDestinationForTrip } from './database';

// Opens the screen a trip notification is about: pay now, the reservation, or the trip.
// A tap that arrives before sign-in (cold start) waits until the signed-in screens exist.

let pending = null;

// MainTabs only exists in the root stack once the traveler is signed in.
const reachable = (nav) => Boolean(nav?.isReady?.() && nav.getRootState?.()?.routeNames?.includes('MainTabs'));

async function go(nav, target) {
  if (target.kind === 'payment') {
    nav.navigate('BookingFlow', { screen: 'Payment', params: { bookingId: target.bookingId } });
  } else if (target.kind === 'trips') {
    nav.navigate('MainTabs', { screen: 'Trips' });
  } else if (target.kind === 'trip') {
    const destination = await getDestinationForTrip(target.tripId).catch(() => null);
    if (destination) nav.navigate('DestinationDetail', { destination });
    else nav.navigate('MainTabs', { screen: 'Trips' });
  }
}

// Returns true when the notification had somewhere to go (now or once signed in).
export async function openNotification(nav, data) {
  const target = notificationTarget(data);
  if (!target) return false;
  if (!reachable(nav)) {
    pending = target;
    return true;
  }
  await go(nav, target);
  return true;
}

export function openPendingNotification(nav) {
  if (!pending || !reachable(nav)) return;
  const target = pending;
  pending = null;
  go(nav, target);
}
