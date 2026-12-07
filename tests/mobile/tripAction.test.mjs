import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tripAction } from '../../src/utils/tripAction.js';

const now = Date.parse('2026-12-06T10:00:00Z');
const trip = (status, departure = '2026-12-20T06:00:00Z') => ({ status, departure_date: departure });

test('a place with a bookable trip offers to view bookable trips', () => {
  assert.deepEqual(tripAction([trip('upcoming')], now), { kind: 'book', label: 'View bookable trips', needsProfile: true });
  assert.deepEqual(tripAction([trip('active'), trip('collecting_interest')], now), { kind: 'book', label: 'View bookable trips', needsProfile: true });
});

test('a place with only trips collecting interest has no button: its pledge cards are on the page', () => {
  assert.deepEqual(tripAction([trip('collecting_interest')], now), { kind: 'pledge', label: null, needsProfile: false });
});

test('a place with no trips offers nothing', () => {
  assert.deepEqual(tripAction([], now), { kind: 'none', label: null, needsProfile: false });
  assert.deepEqual(tripAction(undefined, now), { kind: 'none', label: null, needsProfile: false });
});

test('trips that already left, or are finished, do not count', () => {
  assert.equal(tripAction([trip('upcoming', '2026-12-01T06:00:00Z')], now).kind, 'none');
  assert.equal(tripAction([trip('completed'), trip('cancelled')], now).kind, 'none');
  assert.equal(tripAction([trip('collecting_interest', '2026-12-01T06:00:00Z')], now).kind, 'none');
});
