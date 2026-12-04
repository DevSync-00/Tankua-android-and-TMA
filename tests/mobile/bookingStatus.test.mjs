import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bookingTab, nextTrip, countdownLabel } from '../../src/utils/bookingStatus.js';

const NOW = Date.parse('2026-12-04T09:00:00Z');
const at = (iso, extra = {}) => ({ status: 'confirmed', payment_status: 'paid', trip: { departure_date: iso, status: 'active' }, ...extra });

test('bookings sort into upcoming, completed and cancelled', () => {
  assert.equal(bookingTab(at('2026-12-10T05:00:00Z'), NOW), 'upcoming');
  assert.equal(bookingTab(at('2026-12-01T05:00:00Z'), NOW), 'completed');
  assert.equal(bookingTab(at('2026-12-10T05:00:00Z', { status: 'cancelled' }), NOW), 'cancelled');
  assert.equal(bookingTab(at('2026-12-10T05:00:00Z', { trip: { departure_date: '2026-12-10T05:00:00Z', status: 'cancelled' } }), NOW), 'cancelled');
});

test('a trip under way stays upcoming until it ends', () => {
  const b = at('2026-12-04T05:00:00Z', { trip: { departure_date: '2026-12-04T05:00:00Z', duration_minutes: 600, status: 'active' } });
  assert.equal(bookingTab(b, NOW), 'upcoming');
});

test('the next trip is the soonest upcoming booking', () => {
  const later = at('2026-12-20T05:00:00Z', { id: 'later' });
  const soon = at('2026-12-06T05:00:00Z', { id: 'soon' });
  const past = at('2026-11-20T05:00:00Z', { id: 'past' });
  const cancelled = at('2026-12-05T05:00:00Z', { id: 'cancelled', status: 'cancelled' });
  assert.equal(nextTrip([later, past, cancelled, soon], NOW).id, 'soon');
  assert.equal(nextTrip([past, cancelled], NOW), null);
  assert.equal(nextTrip(null, NOW), null);
});

test('countdown uses Addis calendar days', () => {
  const now = Date.parse('2026-12-04T18:00:00Z'); // 21:00 in Addis
  assert.equal(countdownLabel(Date.parse('2026-12-04T19:30:00Z'), now), 'Today');
  assert.equal(countdownLabel(Date.parse('2026-12-04T22:30:00Z'), now), 'Tomorrow'); // 01:30 on the 5th in Addis
  assert.equal(countdownLabel(Date.parse('2026-12-09T05:00:00Z'), now), 'In 5 days');
  assert.equal(countdownLabel(NaN, now), null);
});
