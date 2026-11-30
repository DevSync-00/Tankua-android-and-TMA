import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  MOTIFS, MOTIF_KEYS, PALETTE_KEYS, PALETTES, projectToEthiopia, stampTilt, tibebBand,
  motifMarkup, cardMarkup, stampMarkup, mapMarkup, formatStampDate, paletteFor, motifFor,
} from '../../src/passport/art.js';

const root = new URL('../../', import.meta.url);
const migration = readFileSync(new URL('supabase/migrations/20261130000000_travel_passport.sql', root), 'utf8');

function checkList(name) {
  const match = migration.match(new RegExp(`${name} TEXT NOT NULL CHECK \\(${name} IN \\(([^)]*)\\)`));
  return match[1].match(/'([^']+)'/g).map((s) => s.slice(1, -1));
}

test('motif and palette keys match the database CHECK lists', () => {
  assert.deepEqual([...MOTIF_KEYS].sort(), checkList('motif').sort());
  assert.deepEqual([...PALETTE_KEYS].sort(), checkList('palette').sort());
});

test('every motif shape uses a known kind and palette role', () => {
  const roles = new Set(['ink', 'accent', 'deep', 'base', 'base2', 'stamp']);
  for (const [key, motif] of Object.entries(MOTIFS)) {
    assert.ok(motif.label, key);
    assert.ok(motif.shapes.length > 3, key);
    for (const shape of motif.shapes) {
      assert.ok(['path', 'rect', 'circle', 'ellipse', 'line', 'polygon'].includes(shape.k), `${key}: ${shape.k}`);
      assert.ok(shape.f || shape.s, `${key}: shape draws nothing`);
      for (const role of [shape.f, shape.s].filter(Boolean)) assert.ok(roles.has(role), `${key}: ${role}`);
    }
  }
  for (const palette of Object.values(PALETTES)) {
    for (const role of ['base', 'base2', 'deep', 'ink', 'accent', 'stamp']) assert.match(palette[role], /^#[0-9a-f]{6}$/);
  }
});

test('unknown keys fall back to the Tankua design', () => {
  assert.equal(paletteFor('nope'), PALETTES.gold);
  assert.equal(motifFor(undefined), MOTIFS.adey);
});

test('places project inside the map, other locations do not', () => {
  const addis = projectToEthiopia({ lat: 9.03, lng: 38.74 });
  const lalibela = projectToEthiopia({ lat: 12.03, lng: 39.04 });
  assert.ok(addis.x > 100 && addis.x < 140 && addis.y > 110 && addis.y < 130, JSON.stringify(addis));
  assert.ok(lalibela.y < addis.y, 'Lalibela is north of Addis');
  assert.equal(projectToEthiopia({ lat: 51.5, lng: -0.12 }), null);
  assert.equal(projectToEthiopia(null), null);
  assert.equal(projectToEthiopia({ lat: 'x', lng: 1 }), null);
});

test('stamps tilt the same way every time, within eight degrees', () => {
  assert.equal(stampTilt('lalibela'), stampTilt('lalibela'));
  for (const key of ['lalibela', 'gondar', 'destination-1', '']) assert.ok(Math.abs(stampTilt(key)) <= 8);
});

test('the tibeb band fills its width with alternating diamonds', () => {
  const band = tibebBand(70, 10, 7);
  assert.equal(band.length, 10);
  assert.equal(band[1].alt, true);
  assert.equal(band[0].points, '3.5,6.5 7,10 3.5,13.5 0,10');
});

test('markup builders produce SVG and escape text', () => {
  assert.match(motifMarkup('castle', 'royal'), /^<svg [^>]*viewBox="0 0 100 100"/);
  const card = cardMarkup({ id: 'c1', title: 'Harar <Jugol>', native_name: 'ሐረር', palette: 'harar', motif: 'walled-city', edition: 'legendary', serial_number: 7, travelled_on: '2026-03-10T06:00:00Z' });
  assert.match(card, /Harar &lt;Jugol&gt;/);
  assert.match(card, /No\. 0007/);
  assert.match(card, /LEGENDARY/);
  assert.match(card, /TANKUA PASSPORT · 2026/);
  const stamp = stampMarkup({ stamp_key: 'gondar', title: 'Gondar', palette: 'royal', motif: 'castle', first_visit: '2026-03-10T06:00:00Z' });
  assert.match(stamp, /GONDAR/);
  assert.match(stamp, /10 MAR 2026/);
  assert.match(stamp, /#1f5a44/);
  assert.match(mapMarkup([{ palette: 'gold', location: { lat: 9.03, lng: 38.74 } }, { location: null }]), /<circle /);
});

test('stamp dates read day, month and year', () => {
  assert.equal(formatStampDate('2026-01-05T12:00:00Z'), '05 JAN 2026');
  assert.equal(formatStampDate('nonsense'), '');
});

test('the Mini App and admin copies match the canonical modules', async () => {
  const { PASSPORT_COPIES } = await import('../../scripts/sync-passport-art.mjs');
  for (const [source, copy] of PASSPORT_COPIES) {
    assert.equal(readFileSync(new URL(copy, root), 'utf8'), readFileSync(new URL(source, root), 'utf8'),
      `${copy} is stale: run node scripts/sync-passport-art.mjs`);
  }
});

test('long card titles wrap onto two lines and then end in an ellipsis', async () => {
  const { cardTitleLines, stampLayout } = await import('../../src/passport/art.js');
  assert.deepEqual(cardTitleLines('Lalibela'), ['Lalibela']);
  assert.deepEqual(cardTitleLines('Awash National Park Arid Ecosystem Research Outpost'), ['Awash National Park', 'Arid Ecosystem Resear…']);
  assert.deepEqual(cardTitleLines(''), ['']);
  assert.equal(stampLayout({ title: 'Awash National Park Arid Ecosystem' }).title, 'AWASH NATIONAL PARK…');
  assert.equal(stampLayout({ palette: 'royal' }).palette.paper, '#f7f0df');
});
