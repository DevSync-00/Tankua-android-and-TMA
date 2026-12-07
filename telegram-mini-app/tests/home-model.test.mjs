import test from 'node:test';
import assert from 'node:assert/strict';
import {
  greetingName, categoryChips, inCategory, pickFeatured, pickPopular, nextBooking,
  leavingSoon, nearbyPlaces, addRecent, recentPlaces, seasonalMoment, parseGuides, countdownLabel,
} from '../app/homeModel.js';

const NOW = Date.parse('2026-12-07T09:00:00+03:00');
const place = (id, extra = {}) => ({ id, name: `Place ${id}`, category: 'nature', images: [`https://img/${id}.jpg`], ...extra });

test('greets by first name, but not by a handle', () => {
  assert.equal(greetingName({ name: 'Selam Bekele' }), 'Selam');
  assert.equal(greetingName({ name: 'ber.bir' }), null);
  assert.equal(greetingName({ name: 'user123' }), null);
  assert.equal(greetingName(null), null);
});

test('chips list only browse categories that have places, after All', () => {
  const chips = categoryChips([place(1, { category: 'Religious' }), place(2, { category: 'nature' }), place(3, { category: 'business' })]);
  assert.deepEqual(chips, [
    { value: 'all', label: 'All' },
    { value: 'nature', label: 'Nature' },
    { value: 'religious', label: 'Religious' },
  ]);
});

test('a category shows its places, photos first', () => {
  const list = [place(1, { category: 'nature', images: [] }), place(2, { category: 'religious' }), place(3, { category: 'Nature' })];
  assert.deepEqual(inCategory(list, 'nature').map((d) => d.id), [3, 1]);
});

test('featured and popular use admin picks, else places with photos', () => {
  const list = [place(1, { images: [] }), place(2), place(3, { is_featured: true, is_popular: true })];
  assert.deepEqual(pickFeatured(list).map((d) => d.id), [3]);
  assert.deepEqual(pickPopular(list).map((d) => d.id), [3]);
  const plain = [place(1, { images: [] }), place(2)];
  assert.deepEqual(pickFeatured(plain).map((d) => d.id), [2]);
  assert.deepEqual(pickPopular(plain).map((d) => d.id), [2, 1]);
});

test('next booking is the soonest one still to come', () => {
  const trip = (date, status = 'active') => ({ departure_date: date, status });
  const bookings = [
    { id: 'past', status: 'confirmed', scheduled_trip: trip('2026-12-01T06:00:00Z') },
    { id: 'later', status: 'confirmed', scheduled_trip: trip('2027-01-10T06:00:00Z') },
    { id: 'cancelled', status: 'cancelled', scheduled_trip: trip('2026-12-09T06:00:00Z') },
    { id: 'soon', status: 'confirmed', scheduled_trip: trip('2026-12-12T06:00:00Z') },
  ];
  assert.equal(nextBooking(bookings, NOW).id, 'soon');
  assert.equal(nextBooking([], NOW), null);
});

test('leaving soon lists the next three bookable departures with their place', () => {
  const places = [place('a'), place('b')];
  const trips = [
    { id: 1, destination_id: 'a', status: 'active', departure_date: '2026-12-20T06:00:00Z' },
    { id: 2, destination_id: 'b', status: 'upcoming', departure_date: '2026-12-10T06:00:00Z' },
    { id: 3, destination_id: 'a', status: 'collecting_interest', departure_date: '2026-12-11T06:00:00Z' },
    { id: 4, destination_id: 'a', status: 'active', departure_date: '2026-12-01T06:00:00Z' },
    { id: 5, destination_id: 'missing', status: 'active', departure_date: '2026-12-15T06:00:00Z' },
    { id: 6, destination_id: 'b', status: 'active', departure_date: '2026-12-30T06:00:00Z' },
    { id: 7, destination_id: 'b', status: 'active', departure_date: '2027-01-30T06:00:00Z' },
  ];
  const rows = leavingSoon(trips, places, NOW);
  assert.deepEqual(rows.map((row) => row.trip.id), [2, 1, 6]);
  assert.equal(rows[0].destination.id, 'b');
});

test('near you skips places without real coordinates and non-visits', () => {
  const here = { lat: 9.03, lng: 38.74 };
  const list = [
    place('far', { location: { lat: 12.03, lng: 39.04 } }),
    place('close', { location: { coordinates: [38.75, 9.04] } }),
    place('point', { location: 'POINT(38.8 9.1)' }),
    place('none', { city: 'Addis Ababa' }),
    place('clinic', { category: 'medical', location: { lat: 9.03, lng: 38.74 } }),
  ];
  const rows = nearbyPlaces(list, here);
  assert.deepEqual(rows.map((d) => d.id), ['close', 'point', 'far']);
  assert.ok(rows[0].distanceKm < 2);
});

test('recently viewed keeps newest first without duplicates', () => {
  assert.deepEqual(addRecent(['a', 'b'], 'b'), ['b', 'a']);
  assert.deepEqual(addRecent(['a'], null), ['a']);
  assert.equal(addRecent([1, 2, 3, 4, 5, 6, 7, 8], 9).length, 8);
  assert.deepEqual(recentPlaces([place('a'), place('b')], ['b', 'gone', 'a']).map((d) => d.id), ['b', 'a']);
});

test('seasonal card shows Genna now and nothing after Timkat', () => {
  assert.equal(seasonalMoment(new Date(NOW)).id, 'genna-2027');
  assert.equal(seasonalMoment(new Date('2027-01-10T12:00:00+03:00')).id, 'timkat-2027');
  assert.equal(seasonalMoment(new Date('2027-02-01T12:00:00+03:00')), null);
});

test('guides keep only Tankua links and https images', () => {
  const guides = parseGuides({ guides: [
    { slug: 'a', title: 'A', url: 'https://www.tankua.co/guides/a', image: 'https://www.tankua.co/images/a.jpg', readingMinutes: 4 },
    { slug: 'b', title: 'B', url: 'https://example.com/b' },
    { slug: 'c', title: '', url: 'https://www.tankua.co/guides/c' },
    { slug: 'd', title: 'D', url: 'https://www.tankua.co/guides/d', image: 'http://x/d.jpg' },
  ] });
  assert.deepEqual(guides.map((g) => g.slug), ['a', 'd']);
  assert.equal(guides[1].image, null);
  assert.deepEqual(parseGuides(null), []);
});

test('countdown counts Addis Ababa days', () => {
  assert.equal(countdownLabel(Date.parse('2026-12-07T20:00:00+03:00'), NOW), 'Today');
  assert.equal(countdownLabel(Date.parse('2026-12-08T06:00:00+03:00'), NOW), 'Tomorrow');
  assert.equal(countdownLabel(Date.parse('2026-12-12T06:00:00+03:00'), NOW), 'In 5 days');
  assert.equal(countdownLabel(NaN, NOW), null);
});
