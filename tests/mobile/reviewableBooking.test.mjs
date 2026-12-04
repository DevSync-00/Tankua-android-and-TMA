import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reviewableBooking } from '../../src/utils/reviewableBooking.js';

const done = (id, destination_id, extra = {}) => ({ id, destination_id, status: 'completed', payment_status: 'paid', ...extra });

test('returns a completed, paid booking for this destination', () => {
  const bookings = [done('a', 'other'), done('b', 'dest')];
  assert.equal(reviewableBooking(bookings, 'dest').id, 'b');
});

test('skips unpaid, unfinished, and cancelled bookings', () => {
  const bookings = [
    done('a', 'dest', { payment_status: 'pending' }),
    done('b', 'dest', { status: 'confirmed' }),
    done('c', 'dest', { status: 'cancelled' }),
  ];
  assert.equal(reviewableBooking(bookings, 'dest'), null);
});

test('no bookings or no destination means nothing to review', () => {
  assert.equal(reviewableBooking(null, 'dest'), null);
  assert.equal(reviewableBooking([done('a', 'dest')], null), null);
});
