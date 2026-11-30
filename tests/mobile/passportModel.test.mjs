import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizePassport, formatSerial, addisYear, annualPassport, passportTimeline, nextGoal, cardDateRange, tripDays,
} from '../../src/passport/model.js';

const card = (id, on, extra = {}) => ({
  id, stamp_key: extra.stamp_key || id, title: extra.title || id, travelled_on: on, travelled_until: extra.until || on,
  region: extra.region || 'Amhara', motif: 'adey', palette: 'gold', edition: 'classic', serial_number: 1, ...extra,
});

const sample = () => normalizePassport({
  holder: { name: 'Ana', passport_number: 'TK-AAAA-BBBB' },
  cards: [
    card('c3', '2026-11-20T06:00:00Z', { stamp_key: 'gondar', region: 'Amhara' }),
    card('c2', '2026-03-10T06:00:00Z', { stamp_key: 'lalibela', until: '2026-03-12T18:00:00Z' }),
    card('c1', '2025-12-31T22:30:00Z', { stamp_key: 'lalibela', region: 'Amhara' }),
  ],
  stamps: [
    { stamp_key: 'lalibela', title: 'Lalibela', first_visit: '2025-12-31T22:30:00Z', visits: 2 },
    { stamp_key: 'gondar', title: 'Gondar', first_visit: '2026-11-20T06:00:00Z', visits: 1 },
  ],
  achievements: [
    { slug: 'first-stamp', earned: true, earned_at: '2025-12-31T22:30:00Z', progress: 1, goal: 1 },
    { slug: 'three-places', earned: false, progress: 2, goal: 3 },
    { slug: 'ten-places', earned: false, progress: 2, goal: 10 },
  ],
  stats: { trips: 3, years: [{ year: 2026, trips: 3, places: 2 }] },
});

test('a missing or partial document becomes an empty passport', () => {
  const p = normalizePassport(null);
  assert.deepEqual(p.cards, []);
  assert.equal(p.stats.trips, 0);
  assert.deepEqual(normalizePassport({ cards: null }).cards, []);
});

test('serial numbers pad to four digits', () => {
  assert.equal(formatSerial(7), 'No. 0007');
  assert.equal(formatSerial(12345), 'No. 12345');
  assert.equal(formatSerial(undefined), '');
});

test('years follow Addis Ababa time', () => {
  assert.equal(addisYear('2025-12-31T22:30:00Z'), 2026);
  assert.equal(addisYear('2025-12-31T20:00:00Z'), 2025);
  assert.equal(addisYear(null), null);
});

test('trips count at least one day each', () => {
  assert.equal(tripDays(card('a', '2026-03-10T06:00:00Z', { until: '2026-03-12T18:00:00Z' })), 3);
  assert.equal(tripDays(card('b', '2026-03-10T06:00:00Z', { until: '2026-03-10T16:00:00Z' })), 1);
  assert.equal(tripDays({ travelled_on: null }), 0);
});

test('the annual passport holds only that year, oldest first, and marks new places', () => {
  const year = annualPassport(sample(), 2026);
  assert.deepEqual(year.cards.map((c) => c.id), ['c1', 'c2', 'c3']);
  assert.equal(year.stats.trips, 3);
  assert.equal(year.stats.places, 2);
  assert.equal(year.stats.newPlaces, 2);
  assert.equal(year.stats.days, 5);
  assert.deepEqual(year.stamps.map((s) => [s.stamp_key, s.visitsThisYear, s.isNew]), [['lalibela', 2, true], ['gondar', 1, true]]);
  assert.deepEqual(year.achievements.map((a) => a.slug), ['first-stamp']);
  assert.equal(annualPassport(sample(), 2024), null);
});

test('the timeline groups trips by year and month, newest first', () => {
  const timeline = passportTimeline(sample());
  assert.deepEqual(timeline.map((y) => y.year), [2026]);
  assert.deepEqual(timeline[0].months.map((m) => [m.label, m.cards.length]), [['November', 1], ['March', 1], ['January', 1]]);
});

test('the next goal is the unearned achievement closest to done', () => {
  assert.equal(nextGoal(sample()).slug, 'three-places');
  assert.equal(nextGoal(normalizePassport({ achievements: [{ slug: 'x', earned: true }] })), null);
});

test('date ranges read naturally', () => {
  assert.equal(cardDateRange(card('a', '2026-03-10T06:00:00Z', { until: '2026-03-12T18:00:00Z' })), '10–12 Mar 2026');
  assert.equal(cardDateRange(card('a', '2026-03-30T06:00:00Z', { until: '2026-04-02T18:00:00Z' })), '30 Mar – 2 Apr 2026');
  assert.equal(cardDateRange(card('a', '2026-03-10T06:00:00Z')), '10 Mar 2026');
  assert.equal(cardDateRange({}), '');
});
