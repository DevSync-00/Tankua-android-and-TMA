import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseCommand, jpegSize, documentProblem, sizeProblem, SOURCES, sourceByCode,
  encodeAction, decodeAction, commonsSearchUrl, formatProgress, MAX_FILES, placeButtons,
} from '../../supabase/functions/photo-bot/logic.js';

test('parseCommand reads a command, its bot suffix and its argument', () => {
  assert.deepEqual(parseCommand('/next'), { name: 'next', arg: '' });
  assert.deepEqual(parseCommand('/skip@TankuaPhotosBot  closed for repairs '), { name: 'skip', arg: 'closed for repairs' });
  assert.deepEqual(parseCommand('/USE 2'), { name: 'use', arg: '2' });
  assert.equal(parseCommand('hello'), null);
  assert.equal(parseCommand(''), null);
  assert.equal(parseCommand(undefined), null);
});

// A minimal JPEG: SOI, an APP0 segment, then SOF0 with height 1067 and width 1600.
function jpeg(width, height, sof = 0xc0) {
  return Uint8Array.from([
    0xff, 0xd8,
    0xff, 0xe0, 0x00, 0x04, 0x00, 0x00,
    0xff, sof, 0x00, 0x0b, 0x08, height >> 8, height & 255, width >> 8, width & 255, 0x03, 0x01, 0x22, 0x00,
  ]);
}

test('jpegSize reads width and height from a baseline or progressive frame', () => {
  assert.deepEqual(jpegSize(jpeg(1600, 1067)), { width: 1600, height: 1067 });
  assert.deepEqual(jpegSize(jpeg(2400, 1600, 0xc2)), { width: 2400, height: 1600 });
});

test('jpegSize returns null for data that is not a JPEG', () => {
  assert.equal(jpegSize(Uint8Array.from([0x89, 0x50, 0x4e, 0x47])), null);
  assert.equal(jpegSize(Uint8Array.from([0xff, 0xd8, 0xff])), null);
});

test('documentProblem accepts a JPEG file of up to 2 MB', () => {
  assert.equal(documentProblem({ mime_type: 'image/jpeg', file_size: 1_900_000 }), null);
  assert.equal(documentProblem({ file_name: 'Lalibela 01.JPG', file_size: 900_000 }), null);
});

test('documentProblem rejects other types and files over 2 MB', () => {
  assert.equal(documentProblem({ mime_type: 'image/png', file_name: 'a.png', file_size: 10 }), 'not-jpeg');
  assert.equal(documentProblem({ mime_type: 'image/jpeg', file_size: 2 * 1024 * 1024 + 1 }), 'too-big');
});

test('sizeProblem needs a readable JPEG at least 1200 px wide', () => {
  assert.equal(sizeProblem({ width: 1200, height: 896 }), null);
  assert.equal(sizeProblem({ width: 2400, height: 1600 }), null);
  assert.equal(sizeProblem({ width: 1199, height: 800 }), 'too-small');
  assert.equal(sizeProblem(null), 'unreadable');
});

test('the five sources match the sheet, and only Taken by Tankua needs no detail', () => {
  assert.equal(SOURCES.length, 5);
  assert.deepEqual(SOURCES.map((s) => s.label), [
    'Taken by Tankua', 'Operator, with written permission', 'Unsplash', 'Pexels', 'Wikimedia CC0 or public domain',
  ]);
  assert.equal(sourceByCode('tankua').detailPrompt, null);
  for (const code of ['operator', 'unsplash', 'pexels', 'wikimedia']) assert.ok(sourceByCode(code).detailPrompt);
  assert.equal(sourceByCode('flickr'), null);
});

test('actions round-trip through callback data within Telegram’s 64 bytes', () => {
  const id = '6364f9c1-56ea-43a3-8e1a-46593f4aa947';
  const data = encodeAction('approve', id);
  assert.ok(new TextEncoder().encode(data).length <= 64);
  assert.deepEqual(decodeAction(data), { action: 'approve', value: id });
  assert.equal(decodeAction('nonsense'), null);
  assert.equal(decodeAction('drop:1'), null);
});

test('commonsSearchUrl searches Wikimedia Commons images for the name', () => {
  assert.equal(commonsSearchUrl('Adadi Mariam'),
    'https://commons.wikimedia.org/w/index.php?search=Adadi%20Mariam&title=Special:MediaSearch&type=image');
});

test('formatProgress totals each status and splits them by priority', () => {
  const text = formatProgress({
    rows: [
      { priority: 3, status: 'approved', count: 4 },
      { priority: 3, status: 'open', count: 196 },
      { priority: 4, status: 'open', count: 726 },
      { priority: 2, status: 'submitted', count: 1 },
    ],
    week: [{ name: 'Hana', approved: 3 }],
  });
  assert.match(text, /Approved: 4/);
  assert.match(text, /Waiting for review: 1/);
  assert.match(text, /P3: 4 approved of 200/);
  assert.match(text, /Hana: 3/);
});

test('a place takes one photo', () => {
  assert.equal(MAX_FILES, 1);
});

test('the pick, more, cant and swap actions round-trip', () => {
  const id = '6364f9c1-56ea-43a3-8e1a-46593f4aa947';
  for (const action of ['pick', 'cant', 'swap']) {
    assert.deepEqual(decodeAction(encodeAction(action, id)), { action, value: id });
    assert.ok(new TextEncoder().encode(encodeAction(action, id)).length <= 64);
  }
  assert.deepEqual(decodeAction('more:list'), { action: 'more', value: 'list' });
});

test('placeButtons makes one button per place plus a button for other places', () => {
  const places = Array.from({ length: 10 }, (_, i) => ({
    destination_id: `00000000-0000-4000-8000-0000000000${String(i).padStart(2, '0')}`,
    name: `Place ${i}`, city: 'Lalibela',
  }));
  const rows = placeButtons(places);
  assert.equal(rows.length, 11);
  assert.equal(rows[0][0].text, 'Place 0 · Lalibela');
  assert.equal(rows[0][0].callback_data, `pick:${places[0].destination_id}`);
  assert.equal(rows[10][0].callback_data, 'more:list');
});

test('placeButtons shortens long names and skips a city that repeats the name', () => {
  const rows = placeButtons([
    { destination_id: 'a', name: 'A very long monastery name that would not fit on one button at all', city: 'Gondar' },
    { destination_id: 'b', name: 'Harar', city: 'Harar' },
  ]);
  assert.ok(rows[0][0].text.length <= 48);
  assert.ok(rows[0][0].text.endsWith('…'));
  assert.equal(rows[1][0].text, 'Harar');
});
