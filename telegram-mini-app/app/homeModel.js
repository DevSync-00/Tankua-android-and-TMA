// What the Home tab shows and in what order, matching the mobile app's Home screen
// (src/screens/HomeScreen.js and src/utils/destinationDisplay.js). Kept free of imports
// so Node tests can load it.

const titleCase = (value) => value.charAt(0).toUpperCase() + value.slice(1);
const lower = (value) => String(value || '').trim().toLowerCase();

// A first name to greet, or null when the profile name is really a handle.
export function greetingName(user) {
  const first = String(user?.name || user?.first_name || '').trim().split(/\s+/)[0] || '';
  if (!first || /[._@\d]/.test(first) || first.length > 20) return null;
  return first;
}

// Readable chip labels for category names that mean little on their own.
const CATEGORY_LABELS = {
  dark: 'Memorials', cruise: 'Boat trips', sacred: 'Sacred sites', voluntourism: 'Volunteering',
  agritourism: 'Farm stays', ancestry: 'Heritage', space: 'Stargazing', ecotourism: 'Eco travel',
};
export const categoryLabel = (value) => CATEGORY_LABELS[value] || titleCase(value);

// Categories people browse by, in chip order. Others still show under All.
const BROWSE_CATEGORIES = [
  'nature', 'religious', 'historical', 'cultural', 'adventure', 'wildlife',
  'culinary', 'shopping', 'park', 'museum', 'monument', 'city',
];

export function categoryChips(destinations, max = 8) {
  const present = new Set((destinations || []).map((d) => lower(d?.category)));
  const chips = BROWSE_CATEGORIES.filter((value) => present.has(value)).slice(0, max);
  return [{ value: 'all', label: 'All' }, ...chips.map((value) => ({ value, label: categoryLabel(value) }))];
}

// True when the place has a photo of its own (the Mini App fills in a stock image otherwise).
export const hasOwnPhoto = (d) => Array.isArray(d?.images) && d.images.some((url) => typeof url === 'string' && url.trim());

const photoFirst = (list) => [...list.filter(hasOwnPhoto), ...list.filter((d) => !hasOwnPhoto(d))];

export function inCategory(destinations, category) {
  return photoFirst((destinations || []).filter((d) => lower(d.category) === category));
}

// Featured row: the admin's picks, else the first places with their own photos.
export function pickFeatured(destinations, max = 6) {
  const list = destinations || [];
  const picked = list.filter((d) => d?.is_featured);
  return (picked.length ? picked : list.filter(hasOwnPhoto)).slice(0, max);
}

// Popular grid: the admin's picks (at most six), else photos first.
export function pickPopular(destinations, max = 8) {
  const list = destinations || [];
  const picked = list.filter((d) => d?.is_popular);
  return picked.length ? picked.slice(0, 6) : photoFirst(list).slice(0, max);
}

// When a booking's trip is over: the revised end, the return, or departure plus duration.
function bookingEnd(booking) {
  const trip = booking.scheduled_trip || {};
  const departing = Date.parse(trip.departure_date);
  const revised = Date.parse(trip.revised_end_at);
  const returning = Date.parse(trip.return_date);
  if (Number.isFinite(revised)) return revised;
  if (returning > departing) return returning;
  if (Number.isFinite(departing)) return departing + (trip.duration_minutes || 0) * 60000;
  return Date.parse(booking.date ? booking.date + 'T23:59:59+03:00' : '');
}

const bookingStart = (booking) => {
  const departing = Date.parse(booking.scheduled_trip?.departure_date || booking.departure_date);
  if (Number.isFinite(departing)) return departing;
  const day = Date.parse(booking.date ? booking.date + 'T00:00:00+03:00' : '');
  return Number.isFinite(day) ? day : Infinity;
};

// The soonest booking that isn't cancelled or over, or null.
export function nextBooking(bookings, now = Date.now()) {
  const upcoming = (bookings || []).filter((b) => (
    !['cancelled', 'canceled', 'completed'].includes(b.status)
    && b.scheduled_trip?.status !== 'cancelled'
    && bookingEnd(b) > now
  ));
  upcoming.sort((a, b) => bookingStart(a) - bookingStart(b));
  return upcoming[0] || null;
}

// "Leaving soon": the next bookable departures, each with its place.
export function leavingSoon(trips, destinations, now = Date.now(), max = 3) {
  const byId = new Map((destinations || []).map((d) => [String(d.id), d]));
  return (trips || [])
    .filter((t) => (t.status === 'active' || t.status === 'upcoming') && Date.parse(t.departure_date) > now)
    .sort((a, b) => Date.parse(a.departure_date) - Date.parse(b.departure_date))
    .map((trip) => ({ trip, destination: byId.get(String(trip.destination_id)) }))
    .filter((row) => row.destination)
    .slice(0, max);
}

// A place's own coordinates, or null. Ignores the city fallback the map uses.
export function coordsOf(d) {
  const loc = d?.location;
  let lat;
  let lng;
  if (typeof loc === 'string') {
    const point = loc.match(/POINT\s*\(\s*(-?[\d.]+)\s+(-?[\d.]+)\s*\)/i);
    if (point) { lng = Number(point[1]); lat = Number(point[2]); }
  } else if (loc) {
    lat = Number(loc.lat ?? loc.latitude ?? loc.coordinates?.[1]);
    lng = Number(loc.lng ?? loc.longitude ?? loc.coordinates?.[0]);
  }
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) return null;
  return { lat, lng };
}

function distanceKm(a, b) {
  const rad = (x) => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

// Services and neighbourhoods, not somewhere a traveller visits.
const NOT_A_VISIT = new Set(['medical', 'business', 'educational', 'urban']);

// "Near you": the closest places worth visiting, those with photos first.
export function nearbyPlaces(destinations, here, max = 8) {
  const close = (destinations || [])
    .filter((d) => !NOT_A_VISIT.has(lower(d?.category)))
    .map((d) => { const c = coordsOf(d); return c ? { ...d, distanceKm: distanceKm(here, c) } : null; })
    .filter(Boolean)
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, max * 3);
  return photoFirst(close).slice(0, max);
}

export const kmLabel = (km) => (km < 1 ? 'Under 1 km away' : `${Math.round(km)} km away`);

// Most-recent-first id list without duplicates.
export function addRecent(list, id, max = 8) {
  const current = Array.isArray(list) ? list : [];
  if (!id) return current;
  return [id, ...current.filter((x) => x !== id)].slice(0, max);
}

export function recentPlaces(destinations, ids) {
  const byId = new Map((destinations || []).map((d) => [String(d.id), d]));
  return (ids || []).map((id) => byId.get(String(id))).filter(Boolean);
}

// Seasonal card. Each moment has a fixed window in Addis Ababa time and then hides
// itself. Same dates as the mobile app's src/utils/seasonalMoment.js.
const GUIDES = 'https://www.tankua.co/guides';
const MOMENTS = [
  {
    id: 'genna-2027',
    start: '2026-11-24T00:00:00+03:00',
    end: '2027-01-08T00:00:00+03:00',
    eyebrow: 'Genna · Thursday 7 January',
    title: 'Christmas in Addis Ababa',
    body: 'Where to go for the night service on the 6th, and what to eat while the fast lasts.',
    url: `${GUIDES}/genna-timkat-2027-holiday-travel`,
  },
  {
    id: 'timkat-2027',
    start: '2027-01-08T00:00:00+03:00',
    end: '2027-01-20T00:00:00+03:00',
    eyebrow: 'Timkat · Tuesday 19 January',
    title: 'Timkat processions',
    body: 'Ketera starts on the afternoon of the 18th. Where to stand, and when to arrive.',
    url: `${GUIDES}/genna-timkat-2027-holiday-travel`,
  },
];

export function seasonalMoment(now = new Date()) {
  const t = now.getTime();
  return MOMENTS.find((m) => t >= Date.parse(m.start) && t < Date.parse(m.end)) || null;
}

// Guide list from https://www.tankua.co/api/guides, keeping only links back to the site.
const SITE = 'https://www.tankua.co/';
const text = (value) => (typeof value === 'string' ? value.trim() : '');

export function parseGuides(json, max = 6) {
  const list = json && Array.isArray(json.guides) ? json.guides : [];
  const out = [];
  for (const g of list) {
    const title = text(g?.title);
    const url = text(g?.url);
    if (!title || !url.startsWith(SITE)) continue;
    const image = text(g?.image);
    out.push({
      slug: text(g.slug) || url,
      title,
      category: text(g.category),
      readingMinutes: Number.isFinite(g.readingMinutes) ? g.readingMinutes : null,
      image: image.startsWith('https://') ? image : null,
      url,
    });
    if (out.length >= max) break;
  }
  return out;
}

// "Today", "Tomorrow" or "In N days", in Addis Ababa calendar days (UTC+3, no DST).
const ADDIS_OFFSET = 3 * 3600 * 1000;
const addisDay = (t) => Math.floor((t + ADDIS_OFFSET) / 86400000);

export function countdownLabel(departure, now = Date.now()) {
  if (!Number.isFinite(departure)) return null;
  const days = addisDay(departure) - addisDay(now);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `In ${days} days`;
}
