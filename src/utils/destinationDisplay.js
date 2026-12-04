// How destinations are presented in lists. Kept free of imports so Node tests can load it.

const titleCase = (value) => value.charAt(0).toUpperCase() + value.slice(1);

// Readable chip labels for category names that mean little on their own.
const CATEGORY_LABELS = {
  dark: 'Memorials',
  cruise: 'Boat trips',
  sacred: 'Sacred sites',
  voluntourism: 'Volunteering',
  agritourism: 'Farm stays',
  ancestry: 'Heritage',
  space: 'Stargazing',
  ecotourism: 'Eco travel',
};
export const categoryLabel = (value) => CATEGORY_LABELS[value] || titleCase(value);

// Categories people browse by, in the order chips show them. The data also uses
// labels like "space" or "business" that aren't useful filters; those still show under All.
const BROWSE_CATEGORIES = [
  'nature', 'religious', 'historical', 'cultural', 'adventure', 'wildlife',
  'culinary', 'shopping', 'park', 'museum', 'monument', 'city',
];

// Chips for the browse categories that have at least one place.
export function categoriesFromDestinations(destinations, max = 8) {
  const present = new Set();
  for (const dest of destinations || []) {
    present.add(String(dest?.category || '').trim().toLowerCase());
  }
  const chips = BROWSE_CATEGORIES.filter((value) => present.has(value)).slice(0, max);
  return [{ value: 'all', label: 'All' }, ...chips.map((value) => ({ value, label: categoryLabel(value) }))];
}

// Photo URLs used by more than one place: stock images, not photos of either place.
export function sharedImageUrls(destinations) {
  const owner = new Map();
  const shared = new Set();
  (destinations || []).forEach((dest, index) => {
    for (const url of Array.isArray(dest?.images) ? dest.images : []) {
      if (typeof url !== 'string' || !url) continue;
      if (!owner.has(url)) owner.set(url, index);
      else if (owner.get(url) !== index) shared.add(url);
    }
  });
  return shared;
}

// A place's images minus anything in `exclude` (placeholders and shared stock).
export function ownImages(dest, exclude) {
  const images = Array.isArray(dest?.images) ? dest.images : [];
  return images.filter((url) => typeof url === 'string' && url.trim() && !exclude.has(url));
}

// The location shown under a place name, without repeating the name or itself.
export function placeLine(dest) {
  if (!dest) return null;
  const name = String(dest.name || '').trim().toLowerCase();
  const parts = [];
  for (const part of [dest.city, dest.region]) {
    const text = String(part || '').trim();
    if (!text) continue;
    const key = text.toLowerCase();
    if (key === name || parts.some((p) => p.toLowerCase() === key)) continue;
    parts.push(text);
  }
  return parts.length ? parts.join(', ') : null;
}

// True when the destination has a photo of its own rather than a stock placeholder.
export function hasOwnPhoto(dest, placeholders) {
  const images = Array.isArray(dest?.images) ? dest.images : [];
  const stock = new Set(placeholders || []);
  return images.some((img) => typeof img === 'string' && img.trim() && !stock.has(img));
}

// Places with their own photos first, otherwise in their original order.
export function photoFirst(destinations, placeholders) {
  const list = destinations || [];
  return [
    ...list.filter((d) => hasOwnPhoto(d, placeholders)),
    ...list.filter((d) => !hasOwnPhoto(d, placeholders)),
  ];
}

// Home's Featured row: the admin's picks, else the first places with their own photos.
export function pickFeatured(destinations, placeholders, max = 6) {
  const list = destinations || [];
  const picked = list.filter((d) => d?.is_featured);
  return (picked.length ? picked : list.filter((d) => hasOwnPhoto(d, placeholders))).slice(0, max);
}

// Home's Popular grid: the admin's picks (at most six), else photos first.
export function pickPopular(destinations, placeholders, max = 8) {
  const list = destinations || [];
  const picked = list.filter((d) => d?.is_popular);
  return picked.length ? picked.slice(0, 6) : photoFirst(list, placeholders).slice(0, max);
}

// A first name to greet, or null when the profile name is really a handle.
export function greetingName(user) {
  const first = String(user?.name || '').trim().split(/\s+/)[0] || '';
  if (!first || /[._@\d]/.test(first) || first.length > 20) return null;
  return first;
}

export function coordsOf(dest) {
  const loc = dest?.location || {};
  const lat = Number(loc.lat ?? loc.latitude ?? loc.coordinates?.[1]);
  const lng = Number(loc.lng ?? loc.longitude ?? loc.coordinates?.[0]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) return null;
  return { lat, lng };
}

export function distanceKm(a, b) {
  const rad = (x) => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

// The closest places to a point, each with its distance; places without coordinates are skipped.
export function nearest(destinations, here, max = 6) {
  return (destinations || [])
    .map((d) => { const c = coordsOf(d); return c ? { ...d, distanceKm: distanceKm(here, c) } : null; })
    .filter(Boolean)
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, max);
}

// Categories that are services or neighbourhoods, not somewhere a traveller visits.
const NOT_A_VISIT = new Set(['medical', 'business', 'educational', 'urban']);

// Home's Near you row: nearby places worth visiting, those with photos first.
export function nearbyPlaces(destinations, here, max = 8) {
  const visitable = (destinations || []).filter((d) => !NOT_A_VISIT.has(String(d?.category || '').toLowerCase()));
  const close = nearest(visitable, here, max * 3);
  const withPhoto = close.filter((d) => Array.isArray(d.images) && d.images.length > 0);
  const without = close.filter((d) => !(Array.isArray(d.images) && d.images.length > 0));
  return [...withPhoto, ...without].slice(0, max);
}
