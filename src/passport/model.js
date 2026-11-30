// Pure helpers over the passport document returned by get_my_passport().
// Dates are read in Addis Ababa time (UTC+3, no daylight saving), the same
// zone the database uses to group trips into years.

const ADDIS_OFFSET_MS = 3 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SHORT_MONTHS = MONTHS.map((m) => m.slice(0, 3));

export const EMPTY_STATS = { trips: 0, places: 0, regions: 0, days_travelled: 0, first_trip: null, latest_trip: null, years: [] };

export function normalizePassport(doc) {
  const value = doc && typeof doc === 'object' ? doc : {};
  const list = (x) => (Array.isArray(x) ? x : []);
  return {
    holder: value.holder || null,
    stats: { ...EMPTY_STATS, ...(value.stats || {}), years: list(value.stats?.years) },
    cards: list(value.cards),
    stamps: list(value.stamps),
    collections: list(value.collections),
    achievements: list(value.achievements),
  };
}

function addisParts(value) {
  if (!value) return null;
  const ms = Date.parse(value);
  if (Number.isNaN(ms)) return null;
  const d = new Date(ms + ADDIS_OFFSET_MS);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth(), day: d.getUTCDate() };
}

export const addisYear = (value) => addisParts(value)?.year ?? null;

export function formatSerial(serial) {
  return Number.isFinite(serial) ? `No. ${String(serial).padStart(4, '0')}` : '';
}

export function formatDay(value) {
  const p = addisParts(value);
  return p ? `${p.day} ${SHORT_MONTHS[p.month]} ${p.year}` : '';
}

export function tripDays(card) {
  const start = Date.parse(card?.travelled_on);
  if (Number.isNaN(start)) return 0;
  const end = Date.parse(card.travelled_until);
  const span = Number.isNaN(end) ? 0 : end - start;
  return Math.max(1, Math.ceil(span / DAY_MS));
}

export function cardDateRange(card) {
  const a = addisParts(card?.travelled_on);
  if (!a) return '';
  const b = addisParts(card.travelled_until) || a;
  if (a.year === b.year && a.month === b.month && a.day === b.day) return `${a.day} ${SHORT_MONTHS[a.month]} ${a.year}`;
  if (a.year === b.year && a.month === b.month) return `${a.day}–${b.day} ${SHORT_MONTHS[a.month]} ${a.year}`;
  if (a.year === b.year) return `${a.day} ${SHORT_MONTHS[a.month]} – ${b.day} ${SHORT_MONTHS[b.month]} ${a.year}`;
  return `${a.day} ${SHORT_MONTHS[a.month]} ${a.year} – ${b.day} ${SHORT_MONTHS[b.month]} ${b.year}`;
}

const byDate = (key) => (x, y) => (Date.parse(x[key]) || 0) - (Date.parse(y[key]) || 0);

// Everything the annual passport shows for one year, or null when the
// traveller has no trips that year.
export function annualPassport(passport, year) {
  const p = normalizePassport(passport);
  const cards = p.cards.filter((c) => addisYear(c.travelled_on || c.issued_at) === year)
    .sort((x, y) => (Date.parse(x.travelled_on || x.issued_at) || 0) - (Date.parse(y.travelled_on || y.issued_at) || 0));
  if (!cards.length) return null;

  const stampIndex = new Map(p.stamps.map((s) => [s.stamp_key, s]));
  const stamps = [];
  const seen = new Map();
  for (const c of cards) {
    if (seen.has(c.stamp_key)) {
      seen.get(c.stamp_key).visitsThisYear += 1;
      continue;
    }
    const known = stampIndex.get(c.stamp_key) || {};
    const stamp = {
      stamp_key: c.stamp_key,
      place_key: known.place_key ?? c.place_key ?? null,
      title: known.title || c.title,
      native_name: known.native_name ?? c.native_name ?? null,
      motif: known.motif || c.motif,
      palette: known.palette || c.palette,
      region: known.region ?? c.region ?? null,
      location: known.location ?? c.location ?? null,
      first_visit: known.first_visit || c.travelled_on,
      visitsThisYear: 1,
      isNew: addisYear(known.first_visit || c.travelled_on) === year,
    };
    seen.set(c.stamp_key, stamp);
    stamps.push(stamp);
  }

  return {
    year,
    holder: p.holder,
    cards,
    stamps,
    stats: {
      trips: cards.length,
      places: stamps.length,
      newPlaces: stamps.filter((s) => s.isNew).length,
      regions: new Set(cards.map((c) => c.region).filter(Boolean)).size,
      days: cards.reduce((sum, c) => sum + tripDays(c), 0),
    },
    achievements: p.achievements.filter((a) => a.earned && addisYear(a.earned_at) === year).sort(byDate('earned_at')),
    collections: p.collections,
  };
}

// Years with trips, newest first; each with its months, newest first.
export function passportTimeline(passport) {
  const p = normalizePassport(passport);
  const years = new Map();
  for (const c of p.cards) {
    const parts = addisParts(c.travelled_on || c.issued_at);
    if (!parts) continue;
    if (!years.has(parts.year)) years.set(parts.year, new Map());
    const months = years.get(parts.year);
    if (!months.has(parts.month)) months.set(parts.month, []);
    months.get(parts.month).push(c);
  }
  return [...years.entries()].sort((a, b) => b[0] - a[0]).map(([year, months]) => ({
    year,
    months: [...months.entries()].sort((a, b) => b[0] - a[0]).map(([month, cards]) => ({
      month,
      label: MONTHS[month],
      cards: cards.sort((x, y) => (Date.parse(y.travelled_on) || 0) - (Date.parse(x.travelled_on) || 0)),
    })),
  }));
}

export function passportYears(passport) {
  return passportTimeline(passport).map((y) => y.year);
}

// The unearned achievement the traveller is closest to.
export function nextGoal(passport) {
  const open = normalizePassport(passport).achievements.filter((a) => !a.earned && a.goal > 0);
  if (!open.length) return null;
  return open.sort((a, b) => (b.progress / b.goal) - (a.progress / a.goal) || a.goal - b.goal)[0];
}
