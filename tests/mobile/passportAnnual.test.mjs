import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildAnnualPassportHtml } from '../../src/passport/annualHtml.js';

const card = (i, extra = {}) => ({
  id: `c${i}`, stamp_key: extra.stamp_key || `place-${i}`, title: extra.title || `Place ${i}`, native_name: null,
  travelled_on: `2026-0${(i % 9) + 1}-10T06:00:00Z`, travelled_until: `2026-0${(i % 9) + 1}-11T06:00:00Z`,
  motif: 'castle', palette: 'royal', edition: 'classic', serial_number: i, region: 'Amhara', provider_name: 'Selam Tours',
  location: { lat: 12.6, lng: 37.47 }, ...extra,
});

const passport = (cards, extra = {}) => ({
  holder: { name: 'Ana <Tesfaye>', passport_number: 'TK-1A2B-3C4D', member_since: '2025-06-01T00:00:00Z' },
  cards,
  stamps: [],
  achievements: [{ slug: 'first-stamp', title: 'First stamp', description: 'Complete your first trip.', motif: 'adey', earned: true, earned_at: '2026-01-10T06:00:00Z', progress: 1, goal: 1 }],
  collections: [{ slug: 'historic-route', title: 'The Historic Route', total: 6, collected: 1, places: [] }],
  stats: {},
  ...extra,
});

test('no trips that year means no annual passport', () => {
  assert.equal(buildAnnualPassportHtml(passport([card(1)]), 2019), null);
});

test('the annual passport is a print-ready document for the holder and year', () => {
  const html = buildAnnualPassportHtml(passport([card(1, { title: 'Gondar' }), card(2, { title: 'Lalibela', motif: 'rock-church', palette: 'sandstone' })]), 2026);
  assert.match(html, /^<!doctype html>/);
  assert.match(html, /@page \{ size: A4; margin: 0; \}/);
  assert.match(html, /Ana &lt;Tesfaye&gt;/);
  assert.doesNotMatch(html, /Ana <Tesfaye>/);
  assert.match(html, /TK-1A2B-3C4D/);
  assert.match(html, />2026</);
  assert.match(html, /Gondar/);
  assert.match(html, /Lalibela/);
  assert.match(html, /First stamp/);
  assert.match(html, /The Historic Route/);
  assert.match(html, /Selam Tours/);
  assert.match(html, /<path d="M/);
});

test('cards and stamps flow onto as many pages as they need', () => {
  const cards = Array.from({ length: 9 }, (_, i) => card(i + 1));
  const html = buildAnnualPassportHtml(passport(cards), 2026);
  assert.equal((html.match(/ cards-page"/g) || []).length, 3);
  assert.equal((html.match(/ stamps-page"/g) || []).length, 1);
  const many = Array.from({ length: 13 }, (_, i) => card(i + 1));
  assert.equal((buildAnnualPassportHtml(passport(many), 2026).match(/ stamps-page"/g) || []).length, 2);
});

test('a traveller without a name still gets a passport', () => {
  const html = buildAnnualPassportHtml(passport([card(1)], { holder: { passport_number: 'TK-0000-0000' } }), 2026);
  assert.match(html, /Tankua traveller/);
});
