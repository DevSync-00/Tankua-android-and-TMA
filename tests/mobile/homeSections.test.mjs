import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  pickFeatured, pickPopular, categoriesFromDestinations, categoryLabel, greetingName, coordsOf, distanceKm, nearest, nearbyPlaces, sharedImageUrls, ownImages,
} from '../../src/utils/destinationDisplay.js';
import { seasonalMoment } from '../../src/utils/seasonalMoment.js';

const PH = ['stock'];
const d = (id, extra = {}) => ({ id, name: id, images: ['real-' + id], ...extra });

test('featured uses the admin picks when there are any', () => {
  const list = [d('a'), d('b', { is_featured: true }), d('c', { is_featured: true, images: ['stock'] })];
  assert.deepEqual(pickFeatured(list, PH).map((x) => x.id), ['b', 'c']);
});

test('featured falls back to places with their own photos', () => {
  const list = [d('a', { images: ['stock'] }), d('b'), d('c')];
  assert.deepEqual(pickFeatured(list, PH, 2).map((x) => x.id), ['b', 'c']);
});

test('popular uses the admin picks, else photos first', () => {
  assert.deepEqual(pickPopular([d('a'), d('b', { is_popular: true })], PH).map((x) => x.id), ['b']);
  assert.deepEqual(pickPopular([d('a', { images: [] }), d('b')], PH, 8).map((x) => x.id), ['b', 'a']);
});

test('chips only offer categories people browse by, in a fixed order', () => {
  const chips = categoriesFromDestinations([{ category: 'space' }, { category: 'dark' }, { category: 'religious' }, { category: 'nature' }, { category: 'nature' }]);
  assert.deepEqual(chips.map((c) => c.value), ['all', 'nature', 'religious']);
});

test('category labels are readable', () => {
  assert.equal(categoryLabel('dark'), 'Memorials');
  assert.equal(categoryLabel('nature'), 'Nature');
});

test('a photo used by more than one place counts as stock', () => {
  const list = [{ images: ['m.jpg', 'a.jpg'] }, { images: ['m.jpg'] }, { images: ['b.jpg', 'b.jpg'] }];
  assert.deepEqual([...sharedImageUrls(list)], ['m.jpg']);
  assert.deepEqual(ownImages(list[0], new Set(['m.jpg', 'x.jpg'])), ['a.jpg']);
  assert.deepEqual(ownImages({ images: null }, new Set()), []);
});

test('greeting only uses something that looks like a first name', () => {
  assert.equal(greetingName({ name: 'Rediet Alemu' }), 'Rediet');
  assert.equal(greetingName({ name: 'ber.bir' }), null);
  assert.equal(greetingName({ name: 'user_123' }), null);
  assert.equal(greetingName({ name: '' }), null);
  assert.equal(greetingName(null), null);
});

test('coordinates come from lat/lng or GeoJSON, and zero means unknown', () => {
  assert.deepEqual(coordsOf({ location: { lat: 9.03, lng: 38.74 } }), { lat: 9.03, lng: 38.74 });
  assert.deepEqual(coordsOf({ location: { coordinates: [38.74, 9.03] } }), { lat: 9.03, lng: 38.74 });
  assert.equal(coordsOf({ location: { lat: 0, lng: 0 } }), null);
  assert.equal(coordsOf({}), null);
});

test('distance between Addis and Bishoftu is about 40 km', () => {
  const km = distanceKm({ lat: 9.03, lng: 38.74 }, { lat: 8.75, lng: 38.98 });
  assert.ok(km > 35 && km < 45, String(km));
});

test('nearest sorts by distance and skips places without coordinates', () => {
  const here = { lat: 9.03, lng: 38.74 };
  const list = [
    { id: 'far', location: { lat: 7.0, lng: 38.5 } },
    { id: 'none', location: {} },
    { id: 'close', location: { lat: 9.05, lng: 38.75 } },
  ];
  const out = nearest(list, here, 5);
  assert.deepEqual(out.map((x) => x.id), ['close', 'far']);
  assert.ok(out[0].distanceKm < 5);
});

test('seasonal moment: Genna before 7 January, Timkat until the 19th, nothing after', () => {
  assert.equal(seasonalMoment(new Date('2026-12-04T09:00:00Z')).id, 'genna-2027');
  assert.equal(seasonalMoment(new Date('2027-01-07T20:00:00Z')).id, 'genna-2027');
  assert.equal(seasonalMoment(new Date('2027-01-10T09:00:00Z')).id, 'timkat-2027');
  assert.equal(seasonalMoment(new Date('2027-01-21T09:00:00Z')), null);
  assert.equal(seasonalMoment(new Date('2026-10-01T09:00:00Z')), null);
});

test('near you skips places that are not somewhere to visit, and photos come first', () => {
  const here = { lat: 9.03, lng: 38.74 };
  const at = (id, category, images = []) => ({ id, category, images, location: { lat: 9.04, lng: 38.75 } });
  const out = nearbyPlaces([
    at('hospital', 'medical', ['h.jpg']),
    at('office', 'business'),
    at('campus', 'educational'),
    at('district', 'urban'),
    at('church', 'religious'),
    at('forest', 'nature', ['f.jpg']),
  ], here, 5);
  assert.deepEqual(out.map((x) => x.id), ['forest', 'church']);
});
