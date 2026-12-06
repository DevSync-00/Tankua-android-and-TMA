// Pure rules for the intern photo bot. No imports, so Deno (the edge function)
// and Node (the tests) load the same file.

export const MAX_FILES = 1;
export const MIN_WIDTH = 1200;
export const MAX_BYTES = 2 * 1024 * 1024;

// The same five choices as the tracking sheet's Source column.
export const SOURCES = [
  { code: 'tankua', label: 'Taken by Tankua', detailPrompt: null },
  {
    code: 'operator',
    label: 'Operator, with written permission',
    detailPrompt: 'Who gave permission, and where is the written message saved?',
  },
  { code: 'unsplash', label: 'Unsplash', detailPrompt: 'Send the photographer name or the photo link.' },
  { code: 'pexels', label: 'Pexels', detailPrompt: 'Send the photographer name or the photo link.' },
  {
    code: 'wikimedia',
    label: 'Wikimedia CC0 or public domain',
    detailPrompt: 'Send the Wikimedia Commons file link.',
  },
];

export const sourceByCode = (code) => SOURCES.find((source) => source.code === code) || null;

export function parseCommand(text) {
  const match = /^\/([A-Za-z_]+)(?:@\w+)?(?:\s+([\s\S]*))?$/.exec(String(text || '').trim());
  if (!match) return null;
  return { name: match[1].toLowerCase(), arg: (match[2] || '').trim() };
}

// Frame markers that carry the image size (every SOFn except DHT, JPG and DAC).
const FRAME = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);

export function jpegSize(bytes) {
  if (!bytes || bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let i = 2;
  while (i + 3 < bytes.length) {
    if (bytes[i] !== 0xff) return null;
    const marker = bytes[i + 1];
    if (marker === 0xff) { i += 1; continue; }
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) { i += 2; continue; }
    if (FRAME.has(marker)) {
      if (i + 8 >= bytes.length) return null;
      return {
        height: (bytes[i + 5] << 8) | bytes[i + 6],
        width: (bytes[i + 7] << 8) | bytes[i + 8],
      };
    }
    i += 2 + ((bytes[i + 2] << 8) | bytes[i + 3]);
  }
  return null;
}

// What Telegram tells us before we download anything.
export function documentProblem(doc) {
  const isJpeg = doc?.mime_type === 'image/jpeg' || /\.jpe?g$/i.test(doc?.file_name || '');
  if (!isJpeg) return 'not-jpeg';
  if ((doc?.file_size || 0) > MAX_BYTES) return 'too-big';
  return null;
}

// What the file itself tells us once downloaded.
export function sizeProblem(size) {
  if (!size) return 'unreadable';
  return size.width >= MIN_WIDTH ? null : 'too-small';
}

const ACTIONS = new Set(['allow', 'block', 'approve', 'redo', 'src', 'pick', 'more', 'cant', 'swap']);

export const encodeAction = (action, value) => `${action}:${value}`;

export function decodeAction(data) {
  const at = String(data || '').indexOf(':');
  if (at < 1) return null;
  const action = data.slice(0, at);
  return ACTIONS.has(action) ? { action, value: data.slice(at + 1) } : null;
}

// One button per place, then a button for a fresh list. Telegram buttons hold about 48 characters.
export function placeButtons(places) {
  const label = (place) => {
    const text = place.city && place.city !== place.name ? `${place.name} · ${place.city}` : place.name;
    return text.length > 48 ? `${text.slice(0, 47).trimEnd()}…` : text;
  };
  return [
    ...places.map((place) => [{ text: label(place), callback_data: encodeAction('pick', place.destination_id) }]),
    [{ text: 'Show other places', callback_data: encodeAction('more', 'list') }],
  ];
}

export const commonsSearchUrl = (name) =>
  `https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(name)}&title=Special:MediaSearch&type=image`;

const sum = (rows, test) => rows.filter(test).reduce((total, row) => total + Number(row.count), 0);

// rows: [{ priority, status, count }] where status is open | claimed | submitted | redo | approved | no_photo.
// week: [{ name, approved }] approvals per intern in the last 7 days.
export function formatProgress({ rows, week }) {
  const lines = [
    'Photo progress',
    `Approved: ${sum(rows, (r) => r.status === 'approved')}`,
    `Waiting for review: ${sum(rows, (r) => r.status === 'submitted')}`,
    `Being worked on: ${sum(rows, (r) => r.status === 'claimed' || r.status === 'redo')}`,
    `No photo found: ${sum(rows, (r) => r.status === 'no_photo')}`,
    `Not started: ${sum(rows, (r) => r.status === 'open')}`,
    '',
  ];
  for (const priority of [...new Set(rows.map((r) => r.priority))].sort((a, b) => a - b)) {
    const total = sum(rows, (r) => r.priority === priority);
    const done = sum(rows, (r) => r.priority === priority && r.status === 'approved');
    lines.push(`P${priority}: ${done} approved of ${total}`);
  }
  if (week?.length) {
    lines.push('', 'Approved this week');
    for (const intern of week) lines.push(`${intern.name}: ${intern.approved}`);
  }
  return lines.join('\n');
}
