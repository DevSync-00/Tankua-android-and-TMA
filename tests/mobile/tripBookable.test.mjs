import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tripBookingProblem } from '../../src/utils/tripBookable.js';

const NOW = Date.parse('2026-12-04T09:00:00Z');
const trip = (extra = {}) => ({ status: 'active', departure_date: '2026-12-10T05:00:00Z', price: 1200, ...extra });

test('a priced, open, future departure can be booked', () => {
  assert.equal(tripBookingProblem(trip(), NOW), null);
});

test('no price means no booking', () => {
  assert.equal(tripBookingProblem(trip({ price: null }), NOW), 'no-price');
  assert.equal(tripBookingProblem(trip({ price: 0 }), NOW), 'no-price');
  assert.equal(tripBookingProblem(trip({ price: 'abc' }), NOW), 'no-price');
});

test('departed or closed trips cannot be booked', () => {
  assert.equal(tripBookingProblem(trip({ departure_date: '2026-12-01T05:00:00Z' }), NOW), 'departed');
  assert.equal(tripBookingProblem(trip({ status: 'collecting_interest' }), NOW), 'closed');
  assert.equal(tripBookingProblem(null, NOW), 'closed');
});
