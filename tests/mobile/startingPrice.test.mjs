import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startingPrice, formatStartingPrice } from '../../src/utils/startingPrice.js';

test('picks the cheapest trip price', () => {
  const trips = [{ price: 2500, currency: 'ETB' }, { price: 1200, currency: 'ETB' }, { price: 4000 }];
  assert.deepEqual(startingPrice(trips), { amount: 1200, currency: 'ETB' });
});

test('ignores missing, zero, and non-numeric prices', () => {
  const trips = [{ price: 0 }, { price: null }, {}, { price: 'abc' }, { price: '900' }];
  assert.deepEqual(startingPrice(trips), { amount: 900, currency: 'ETB' });
});

test('no priced trips means no starting price, never a made-up one', () => {
  assert.equal(startingPrice([]), null);
  assert.equal(startingPrice([{ price: 0 }]), null);
  assert.equal(startingPrice(null), null);
});

test('formats with thousands separators', () => {
  assert.equal(formatStartingPrice({ amount: 12500, currency: 'ETB' }), 'ETB 12,500');
  assert.equal(formatStartingPrice(null), null);
});
