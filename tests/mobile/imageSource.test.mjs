import { test } from 'node:test';
import assert from 'node:assert/strict';
import { imageSource } from '../../src/components/tma/imageSource.js';

test('uses the first destination image as a uri', () => {
  assert.deepEqual(imageSource({ images: ['https://a/1.jpg', 'https://a/2.jpg'] }), { uri: 'https://a/1.jpg' });
});

test('keeps bundled require() numbers', () => {
  assert.equal(imageSource(42), 42);
});

test('returns null when there is no image', () => {
  assert.equal(imageSource({ images: [] }), null);
  assert.equal(imageSource(''), null);
  assert.equal(imageSource(undefined), null);
});
