import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseGuides } from '../../src/utils/parseGuides.js';

const good = {
  slug: 'day-trips', title: 'Day trips', description: 'Where to go', category: 'Travel planning',
  readingMinutes: 6, image: 'https://www.tankua.co/images/a.jpg', url: 'https://www.tankua.co/guides/day-trips',
};

test('keeps well-formed guides, newest order preserved, capped', () => {
  const out = parseGuides({ guides: [good, { ...good, slug: 'b', url: 'https://www.tankua.co/guides/b' }] }, 1);
  assert.equal(out.length, 1);
  assert.equal(out[0].slug, 'day-trips');
});

test('drops guides without a title or with a link off the Tankua site', () => {
  const out = parseGuides({ guides: [
    { ...good, title: '' },
    { ...good, slug: 'x', url: 'https://evil.example/guides/x' },
    { ...good, slug: 'y', url: 'http://www.tankua.co/guides/y' },
    good,
  ] });
  assert.deepEqual(out.map((g) => g.slug), ['day-trips']);
});

test('an image off https is dropped but the guide stays', () => {
  const [g] = parseGuides({ guides: [{ ...good, image: 'http://x/y.jpg' }] });
  assert.equal(g.image, null);
});

test('anything else gives an empty list', () => {
  assert.deepEqual(parseGuides(null), []);
  assert.deepEqual(parseGuides({ guides: 'nope' }), []);
  assert.deepEqual(parseGuides('<html>'), []);
});
