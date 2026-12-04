// How destinations are presented in lists. Kept free of imports so Node tests can load it.

const titleCase = (value) => value.charAt(0).toUpperCase() + value.slice(1);

// Category chips built from the places we actually have, most common first.
// "other" and blank categories don't get a chip; they still show under All.
export function categoriesFromDestinations(destinations, max = 8) {
  const counts = new Map();
  for (const dest of destinations || []) {
    const key = String(dest?.category || '').trim().toLowerCase();
    if (!key || key === 'other') continue;
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, max);
  return [{ value: 'all', label: 'All' }, ...ranked.map(([value]) => ({ value, label: titleCase(value) }))];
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
