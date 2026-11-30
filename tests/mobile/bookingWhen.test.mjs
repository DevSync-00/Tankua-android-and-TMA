import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bookingWhen } from '../../src/utils/bookingWhen.js';

test('date-only booking (no trip join) shows the calendar date and no time', () => {
  const when = bookingWhen({ date: '2026-12-05' });
  assert.equal(when.hasTime, false);
  assert.equal(when.date.getFullYear(), 2026);
  assert.equal(when.date.getMonth(), 11);
  assert.equal(when.date.getDate(), 5);
});

test('trip departure gives a real date and time', () => {
  const when = bookingWhen({ date: '2026-12-05', trip: { departure_date: '2026-12-05T04:30:00Z' } });
  assert.equal(when.hasTime, true);
  assert.equal(when.date.toISOString(), '2026-12-05T04:30:00.000Z');
});

test('no date at all', () => {
  assert.equal(bookingWhen({}), null);
  assert.equal(bookingWhen(null), null);
});
