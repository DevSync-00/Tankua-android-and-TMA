import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const root = new URL('../../', import.meta.url);
const stub = readFileSync(new URL('tests/db/supabase-stub.sql', root), 'utf8');
const migration = readFileSync(new URL('supabase/migrations/20261130000000_travel_passport.sql', root), 'utf8');

const ids = {
  ana: '00000000-0000-4000-8000-00000000000a',
  ben: '00000000-0000-4000-8000-00000000000b',
  admin: '00000000-0000-4000-8000-0000000000ad',
};

async function database({ before } = {}) {
  const db = new PGlite();
  await db.exec(stub);
  await db.exec(`
    INSERT INTO public.users (id, name, created_at) VALUES
      ('${ids.ana}', 'Ana Tesfaye', '2026-01-05'), ('${ids.ben}', 'Ben', '2026-02-01'), ('${ids.admin}', 'Admin', NOW());
    INSERT INTO public.admin_users (id, email) VALUES ('${ids.admin}', 'ops@example.com');
  `);
  if (before) await before(db);
  await db.exec(migration);
  return db;
}

async function one(db, sql, params) {
  const { rows } = await db.query(sql, params);
  return rows[0];
}

async function destination(db, { name, city = null, region = null, category = null } = {}) {
  return (await one(db, `INSERT INTO public.destinations (name, city, region, category, location)
    VALUES ($1, $2, $3, $4, '{"lat": 12.03, "lng": 39.04}') RETURNING id`, [name, city, region, category])).id;
}

async function trip(db, destinationId, { departs = '2026-03-10T06:00:00Z', returns = '2026-03-12T18:00:00Z' } = {}) {
  return (await one(db, `INSERT INTO public.trips (destination_id, status, departure_date, return_date)
    VALUES ($1, 'active', $2, $3) RETURNING id`, [destinationId, departs, returns])).id;
}

async function booking(db, userId, tripId, { paid = true } = {}) {
  return (await one(db, `INSERT INTO public.bookings (user_id, trip_id, status, payment_status, seats)
    VALUES ($1, $2, 'confirmed', $3, 2) RETURNING id`, [userId, tripId, paid ? 'paid' : 'pending'])).id;
}

// What closeout_provider_trip('complete') does: trip first, then its paid bookings.
async function completeTrip(db, tripId) {
  await db.query(`UPDATE public.trips SET status = 'completed' WHERE id = $1`, [tripId]);
  await db.query(`UPDATE public.bookings SET status = 'completed'
    WHERE trip_id = $1 AND status = 'confirmed' AND payment_status = 'paid'`, [tripId]);
}

async function as(db, userId, sql, params) {
  await db.exec(`SET ROLE authenticated; SELECT set_config('request.jwt.claim.sub', '${userId}', false);`);
  try {
    return await db.query(sql, params);
  } finally {
    await db.exec(`RESET ROLE; SELECT set_config('request.jwt.claim.sub', '', false);`);
  }
}

async function passport(db, userId) {
  return (await as(db, userId, 'SELECT public.get_my_passport() AS p')).rows[0].p;
}

async function cardCount(db, where = 'TRUE') {
  return Number((await one(db, `SELECT count(*) AS n FROM public.passport_cards WHERE ${where}`)).n);
}

test('completing a paid trip issues one card for the booking', async () => {
  const db = await database();
  const t = await trip(db, await destination(db, { name: 'Lalibela Rock Churches', city: 'Lalibela', region: 'Amhara' }));
  const b = await booking(db, ids.ana, t);

  await completeTrip(db, t);

  const card = await one(db, 'SELECT * FROM public.passport_cards WHERE booking_id = $1', [b]);
  assert.equal(card.user_id, ids.ana);
  assert.equal(card.issued_place_key, 'lalibela');
  assert.equal(card.serial_number, 1);
  assert.equal(card.verification, 'booking_completed');
  assert.equal(card.snapshot.destination_name, 'Lalibela Rock Churches');
});

test('no card while the booking is unpaid, cancelled, or the trip is not completed', async () => {
  const db = await database();
  const d = await destination(db, { name: 'Gondar Castles', city: 'Gonder' });

  const unpaidTrip = await trip(db, d);
  await booking(db, ids.ana, unpaidTrip, { paid: false });
  await completeTrip(db, unpaidTrip);

  const openTrip = await trip(db, d);
  const early = await booking(db, ids.ana, openTrip);
  await db.query(`UPDATE public.bookings SET status = 'completed' WHERE id = $1`, [early]);

  const cancelledTrip = await trip(db, d);
  const cancelled = await booking(db, ids.ana, cancelledTrip);
  await db.query(`UPDATE public.bookings SET status = 'cancelled' WHERE id = $1`, [cancelled]);
  await completeTrip(db, cancelledTrip);

  assert.equal(await cardCount(db), 0);
});

test('a booking never gets a second card', async () => {
  const db = await database();
  const t = await trip(db, await destination(db, { name: 'Axum Stelae Field', city: 'Axum' }));
  const b = await booking(db, ids.ana, t);
  await completeTrip(db, t);

  await db.query(`UPDATE public.bookings SET status = 'completed', payment_status = 'paid' WHERE id = $1`, [b]);
  await db.query(`UPDATE public.trips SET status = 'ongoing' WHERE id = $1`, [t]);
  await db.query(`UPDATE public.trips SET status = 'completed' WHERE id = $1`, [t]);
  const issued = (await as(db, ids.admin, 'SELECT public.admin_issue_missing_passport_cards() AS n')).rows[0].n;

  assert.equal(issued, 0);
  assert.equal(await cardCount(db), 1);
  await assert.rejects(db.query(`INSERT INTO public.passport_cards (user_id, booking_id, issued_place_key, serial_number)
    VALUES ($1, $2, 'axum', 9)`, [ids.ana, b]), /duplicate key/);
});

test('a refund withdraws the card; an admin revocation outlasts the booking qualifying again', async () => {
  const db = await database();
  const t = await trip(db, await destination(db, { name: 'Harar Jugol', city: 'Harar' }));
  const b = await booking(db, ids.ana, t);
  await completeTrip(db, t);

  await db.query(`UPDATE public.bookings SET payment_status = 'refunded' WHERE id = $1`, [b]);
  let card = await one(db, 'SELECT * FROM public.passport_cards WHERE booking_id = $1', [b]);
  assert.equal(card.revoked_kind, 'system');
  assert.equal((await passport(db, ids.ana)).cards.length, 0);

  await db.query(`UPDATE public.bookings SET payment_status = 'paid' WHERE id = $1`, [b]);
  assert.equal((await passport(db, ids.ana)).cards.length, 1);

  await as(db, ids.admin, `SELECT public.admin_revoke_passport_card($1, 'Issued in error')`, [card.id]);
  await db.query(`UPDATE public.bookings SET payment_status = 'refunded' WHERE id = $1`, [b]);
  await db.query(`UPDATE public.bookings SET payment_status = 'paid' WHERE id = $1`, [b]);
  card = await one(db, 'SELECT * FROM public.passport_cards WHERE booking_id = $1', [b]);
  assert.equal(card.revoked_kind, 'admin');
  assert.equal(card.revoked_reason, 'Issued in error');

  await as(db, ids.admin, 'SELECT public.admin_restore_passport_card($1)', [card.id]);
  assert.equal((await passport(db, ids.ana)).cards.length, 1);
  const audit = await one(db, `SELECT count(*) AS n FROM public.audit_logs WHERE action LIKE 'passport.%'`);
  assert.equal(Number(audit.n), 2);
});

test('admins cannot restore a card whose booking no longer qualifies', async () => {
  const db = await database();
  const t = await trip(db, await destination(db, { name: 'Konso Villages', city: 'Karati' }));
  const b = await booking(db, ids.ana, t);
  await completeTrip(db, t);
  await db.query(`UPDATE public.bookings SET payment_status = 'refunded' WHERE id = $1`, [b]);
  const card = await one(db, 'SELECT id FROM public.passport_cards WHERE booking_id = $1', [b]);

  await assert.rejects(as(db, ids.admin, 'SELECT public.admin_restore_passport_card($1)', [card.id]), /no longer qualifies/);
});

test('several destination rows of one place share a stamp and its serial numbers', async () => {
  const db = await database();
  const churches = await destination(db, { name: 'Lalibela Rock Churches', city: 'Lalibela', region: 'Amhara' });
  const tomb = await destination(db, { name: 'Bete Golgotha Tomb of King Lalibela', city: 'Lalibela', region: 'Amhara' });
  const t1 = await trip(db, churches, { departs: '2026-01-10T06:00:00Z', returns: '2026-01-11T06:00:00Z' });
  const t2 = await trip(db, tomb, { departs: '2026-04-10T06:00:00Z', returns: '2026-04-10T16:00:00Z' });
  await booking(db, ids.ana, t1);
  await booking(db, ids.ben, t1);
  await booking(db, ids.ana, t2);
  await completeTrip(db, t1);
  await completeTrip(db, t2);

  const p = await passport(db, ids.ana);
  assert.equal(p.cards.length, 2);
  assert.equal(p.stamps.length, 1);
  assert.equal(p.stamps[0].place_key, 'lalibela');
  assert.equal(p.stamps[0].visits, 2);
  assert.equal(p.stamps[0].native_name, 'ላሊበላ');
  assert.deepEqual(p.cards.map((c) => c.motif), ['rock-church', 'rock-church']);
  const serials = (await db.query(`SELECT serial_number FROM public.passport_cards ORDER BY serial_number`)).rows;
  assert.deepEqual(serials.map((r) => r.serial_number), [1, 2, 3]);
  assert.equal(p.stats.days_travelled, 2);
  assert.equal(p.stats.places, 1);
});

test('a destination no place covers gets a card designed from its category and region', async () => {
  const db = await database();
  const d = await destination(db, { name: 'Tomoca Coffee Original Shop', city: 'Kirkos', region: 'Oromia', category: 'culinary' });
  const t = await trip(db, d);
  await booking(db, ids.ana, t);
  await completeTrip(db, t);

  const [card] = (await passport(db, ids.ana)).cards;
  assert.equal(card.title, 'Tomoca Coffee Original Shop');
  assert.equal(card.motif, 'jebena');
  assert.equal(card.palette, 'coffee');
  assert.equal(card.stamp_key, `destination-${d}`);
  assert.equal(card.subtitle, 'Kirkos, Oromia');
});

test('an event edition prints its own card while the stamp stays with the place', async () => {
  const db = await database();
  const t = await trip(db, await destination(db, { name: 'Fasilides Bathing Palace', city: 'Gonder', region: 'Amhara' }));
  await db.query(`INSERT INTO public.passport_trip_editions (trip_id, title, subtitle, palette)
    VALUES ($1, 'Timkat in Gondar', 'Epiphany 2027', 'gold')`, [t]);
  await booking(db, ids.ana, t);
  await completeTrip(db, t);

  const p = await passport(db, ids.ana);
  assert.equal(p.cards[0].title, 'Timkat in Gondar');
  assert.equal(p.cards[0].palette, 'gold');
  assert.equal(p.cards[0].motif, 'castle');
  assert.equal(p.cards[0].edition, 'rare');
  assert.equal(p.cards[0].event_edition, true);
  assert.equal(p.stamps[0].title, 'Gondar');
  assert.equal(p.stamps[0].palette, 'royal');
});

test('achievements and collections follow the cards, dated by the trip that earned them', async () => {
  const db = await database();
  const lalibela = await trip(db, await destination(db, { name: 'Lalibela', city: 'Lalibela', region: 'Amhara' }),
    { departs: '2026-02-01T06:00:00Z', returns: '2026-02-02T06:00:00Z' });
  const axum = await trip(db, await destination(db, { name: 'Axum Obelisks', city: 'Axum', region: 'Tigray' }),
    { departs: '2026-05-01T06:00:00Z', returns: '2026-05-02T06:00:00Z' });
  const harar = await trip(db, await destination(db, { name: 'Harar Jugol', city: 'Harar', region: 'Harari' }),
    { departs: '2026-08-01T06:00:00Z', returns: '2026-08-02T06:00:00Z' });
  for (const t of [lalibela, axum, harar]) {
    await booking(db, ids.ana, t);
    await completeTrip(db, t);
  }

  const p = await passport(db, ids.ana);
  const by = Object.fromEntries(p.achievements.map((a) => [a.slug, a]));
  assert.equal(by['first-stamp'].earned, true);
  assert.equal(by['first-stamp'].earned_at.slice(0, 10), '2026-02-01');
  assert.equal(by['three-places'].earned_at.slice(0, 10), '2026-08-01');
  assert.equal(by['three-regions'].earned, true);
  assert.equal(by['legendary-card'].earned, true);
  assert.equal(by['ten-places'].earned, false);
  assert.equal(by['ten-places'].progress, 3);
  assert.equal(by['collection-historic-route'].goal, 6);
  assert.equal(by['collection-historic-route'].progress, 3);

  const historic = p.collections.find((c) => c.slug === 'historic-route');
  assert.equal(historic.collected, 3);
  assert.equal(historic.places.find((x) => x.place_key === 'gondar').collected, false);
  assert.deepEqual(p.stats.years, [{ year: 2026, trips: 3, places: 3 }]);
  assert.equal(p.holder.name, 'Ana Tesfaye');
  assert.match(p.holder.passport_number, /^TK-[0-9A-F]{4}-[0-9A-F]{4}$/);
});

test('a new traveller gets an empty passport with the catalogue to collect', async () => {
  const db = await database();
  const p = await passport(db, ids.ben);
  assert.equal(p.cards.length, 0);
  assert.equal(p.stats.trips, 0);
  assert.equal(p.collections.length, 5);
  assert.ok(p.achievements.every((a) => !a.earned));
});

test('travellers see only their own cards and cannot touch the catalogue or admin tools', async () => {
  const db = await database();
  const t = await trip(db, await destination(db, { name: 'Simien Mountains National Park' }));
  await booking(db, ids.ana, t);
  await completeTrip(db, t);

  assert.equal((await as(db, ids.ana, 'SELECT * FROM public.passport_cards')).rows.length, 1);
  assert.equal((await as(db, ids.ben, 'SELECT * FROM public.passport_cards')).rows.length, 0);
  assert.equal((await as(db, ids.admin, 'SELECT * FROM public.passport_cards')).rows.length, 1);
  assert.equal((await as(db, ids.ben, 'SELECT * FROM public.passport_places')).rows.length, 0);

  await assert.rejects(as(db, ids.ben, `INSERT INTO public.passport_places (key, title, motif, palette)
    VALUES ('fake', 'Fake', 'adey', 'gold')`), /row-level security/);
  await assert.rejects(as(db, ids.ben, `INSERT INTO public.passport_cards (user_id, booking_id, issued_place_key, serial_number)
    SELECT user_id, id, 'x', 1 FROM public.bookings LIMIT 1`), /permission denied/);
  await assert.rejects(as(db, ids.ben, 'SELECT public.admin_issue_missing_passport_cards()'), /Admin access required/);
  await assert.rejects(as(db, ids.ben, 'SELECT public.get_passport_for_user($1)', [ids.ana]), /permission denied/);
  await assert.rejects(as(db, ids.ben, `SELECT public.sync_passport_card(id) FROM public.bookings`), /permission denied/);
});

test('the migration issues cards for trips completed before the passport existed', async () => {
  const db = await database({
    async before(raw) {
      const d = (await one(raw, `INSERT INTO public.destinations (name, city) VALUES ('Erta Ale', NULL) RETURNING id`)).id;
      const t = (await one(raw, `INSERT INTO public.trips (destination_id, status, departure_date)
        VALUES ($1, 'completed', '2025-12-01T06:00:00Z') RETURNING id`, [d])).id;
      await raw.query(`INSERT INTO public.bookings (user_id, trip_id, status, payment_status) VALUES
        ($1, $2, 'completed', 'paid'), ($3, $2, 'cancelled', 'refunded')`, [ids.ana, t, ids.ben]);
    },
  });

  assert.equal(await cardCount(db), 1);
  const [card] = (await passport(db, ids.ana)).cards;
  assert.equal(card.place_key, 'erta-ale');
  assert.equal(card.edition, 'legendary');
});

test('place terms match whole words only', async () => {
  const db = await database();
  const rows = (await db.query(`SELECT label, public.passport_place_key(NULL, label) AS key FROM (VALUES
    ('Tomoca Coffee Kirkos'), ('Mount Entoto Viewpoint Addis Ababa'), ('Jinka South Omo Museum'),
    ('Fasil Ghebbi Gonder'), ('Simien Mountains Jinbar Waterfall'), ('Avanti Blue Nile Hotel Bahir Dar')
  ) AS v(label)`)).rows;
  assert.deepEqual(Object.fromEntries(rows.map((r) => [r.label, r.key])), {
    'Tomoca Coffee Kirkos': null,
    'Mount Entoto Viewpoint Addis Ababa': 'addis-ababa',
    'Jinka South Omo Museum': 'omo',
    'Fasil Ghebbi Gonder': 'gondar',
    'Simien Mountains Jinbar Waterfall': 'simien',
    'Avanti Blue Nile Hotel Bahir Dar': 'lake-tana',
  });
});
