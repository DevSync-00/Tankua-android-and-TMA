import { test } from 'node:test';
import assert from 'node:assert/strict';
import { notificationTarget } from '../../src/utils/notificationTarget.js';

const trip = '11111111-1111-4111-8111-111111111111';
const booking = '22222222-2222-4222-8222-222222222222';

test('payment is open: go straight to paying for that booking', () => {
  assert.deepEqual(notificationTarget({ event: 'payment_open', trip_id: trip, booking_id: booking }), { kind: 'payment', bookingId: booking });
});

test('the goal was reached and the seats are reserved: show the reservation in Trips', () => {
  assert.deepEqual(notificationTarget({ event: 'interest_goal_reached', trip_id: trip, reservation: 'reserved', booking_id: booking }), { kind: 'trips' });
});

test('the goal was reached but nothing was reserved: open the trip so they can book', () => {
  for (const reservation of ['no_room', 'no_pickup', 'failed', null]) {
    assert.deepEqual(notificationTarget({ event: 'interest_goal_reached', trip_id: trip, reservation }), { kind: 'trip', tripId: trip });
  }
});

test('the trip is open for booking: open the trip', () => {
  assert.deepEqual(notificationTarget({ event: 'trip_open', trip_id: trip, seats: 2 }), { kind: 'trip', tripId: trip });
});

test('data can arrive as a JSON string', () => {
  assert.deepEqual(notificationTarget(JSON.stringify({ event: 'trip_open', trip_id: trip })), { kind: 'trip', tripId: trip });
});

test('anything else, or incomplete data, has no destination', () => {
  assert.equal(notificationTarget(null), null);
  assert.equal(notificationTarget(undefined), null);
  assert.equal(notificationTarget('not json'), null);
  assert.equal(notificationTarget({ event: 'payment_open', trip_id: trip }), null);
  assert.equal(notificationTarget({ event: 'trip_open' }), null);
  assert.equal(notificationTarget({ event: 'something_else', trip_id: trip, booking_id: booking }), null);
  assert.equal(notificationTarget({ type: 'booking_confirmation' }), null);
});
