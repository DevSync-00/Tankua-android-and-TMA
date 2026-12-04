// Seasonal card on Home. Each moment has a fixed window in Addis Ababa time and hides
// itself afterwards, so the card never goes stale. Add next season's dates here.
// Kept free of imports so Node tests can load it.

const GUIDES = 'https://www.tankua.co/guides';

const MOMENTS = [
  {
    id: 'genna-2027',
    // From the start of the Advent fast to the end of Genna day.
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
