import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fontsReady } from '../../src/components/tma/fontGate.js';

test('waits while fonts are loading', () => {
  assert.equal(fontsReady(false, null), false);
});

test('renders once fonts load', () => {
  assert.equal(fontsReady(true, null), true);
});

test('renders with the system font when fonts fail to load', () => {
  assert.equal(fontsReady(false, new Error('network')), true);
});
