import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const stub = read('tests/db/supabase-stub.sql');
const migrations = [
  read('supabase/migrations/20261206000000_intern_photo_bot.sql'),
  read('supabase/migrations/20261206000200_photo_bot_pick_list.sql'),
];

async function database() {
  const db = new PGlite();
  await db.exec(stub);
  await db.exec(`ALTER TABLE public.destinations ALTER COLUMN images DROP DEFAULT;
    ALTER TABLE public.destinations ALTER COLUMN images TYPE TEXT[] USING '{}'::TEXT[];
    ALTER TABLE public.destinations ALTER COLUMN images SET DEFAULT '{}';`);
  for (const migration of migrations) await db.exec(migration);
  return db;
}

const one = async (db, sql, params) => (await db.query(sql, params)).rows[0];
let rank = 0;
async function place(db, name, priority = 3) {
  const { id } = await one(db, `INSERT INTO public.destinations (name, city, region) VALUES ($1, 'Lalibela', 'Amhara') RETURNING id`, [name]);
  await db.query(`INSERT INTO public.photo_queue (destination_id, priority, rank, reason) VALUES ($1, $2, $3, 'Test')`, [id, priority, ++rank]);
  return id;
}
async function intern(db, id, status = 'active') {
  await db.query(`INSERT INTO public.photo_interns (telegram_id, display_name, status) VALUES ($1, $2, $3)`, [id, `Intern ${id}`, status]);
}
const list = async (db) => (await db.query(`SELECT * FROM public.photo_pick_list(10)`)).rows;
const claim = (db, internId, destination) => db.query(`SELECT * FROM public.claim_place($1, $2)`, [internId, destination]);

test('the pick list holds at most ten places, best priority first', async () => {
  const db = await database();
  const best = [await place(db, 'B1', 2), await place(db, 'B2', 2), await place(db, 'B3', 2)];
  for (let i = 0; i < 12; i++) await place(db, `P${i}`, 3);
  const rows = await list(db);
  assert.equal(rows.length, 10);
  assert.deepEqual(rows.slice(0, 3).map((r) => r.destination_id).sort(), best.sort());
  assert.ok(rows.slice(3).every((r) => r.priority === 3));
  assert.ok(rows[0].name && rows[0].city && rows[0].region);
});

test('the pick list is shuffled, so interns do not all see the same ten', async () => {
  const db = await database();
  for (let i = 0; i < 30; i++) await place(db, `P${i}`, 3);
  const seen = new Set();
  for (let i = 0; i < 8; i++) seen.add((await list(db)).map((r) => r.destination_id).sort().join());
  assert.ok(seen.size > 1);
});

test('the pick list leaves out places that are claimed, waiting, approved or closed', async () => {
  const db = await database();
  await intern(db, 1);
  const [a, b, c, d, free] = [await place(db, 'A'), await place(db, 'B'), await place(db, 'C'), await place(db, 'D'), await place(db, 'Free')];
  for (const [id, status] of [[a, 'claimed'], [b, 'submitted'], [c, 'approved'], [d, 'no_photo']]) {
    await db.query(`INSERT INTO public.photo_claims (destination_id, intern_id, status) VALUES ($1, 1, $2)`, [id, status]);
  }
  assert.deepEqual((await list(db)).map((r) => r.destination_id), [free]);
});

test('a place released after three days of silence is listed again', async () => {
  const db = await database();
  await intern(db, 1);
  const id = await place(db, 'Quiet');
  await db.query(`INSERT INTO public.photo_claims (destination_id, intern_id, last_activity_at) VALUES ($1, 1, NOW() - INTERVAL '4 days')`, [id]);
  assert.deepEqual((await list(db)).map((r) => r.destination_id), [id]);
});

test('claim_place gives the chosen place to the first intern only', async () => {
  const db = await database();
  await intern(db, 1); await intern(db, 2);
  const id = await place(db, 'Chosen');
  const first = await claim(db, 1, id);
  assert.equal(first.rows[0].destination_id, id);
  assert.equal(first.rows[0].name, 'Chosen');
  assert.equal((await claim(db, 2, id)).rows.length, 0);
});

test('an intern works on one place at a time', async () => {
  const db = await database();
  await intern(db, 1);
  const a = await place(db, 'A'); const b = await place(db, 'B');
  await claim(db, 1, a);
  await assert.rejects(claim(db, 1, b), /already_working/);
  await db.query(`UPDATE public.photo_claims SET status = 'submitted' WHERE destination_id = $1`, [a]);
  assert.equal((await claim(db, 1, b)).rows[0].destination_id, b);
});

test('claim_place refuses people who are not active interns, and places not in the queue', async () => {
  const db = await database();
  await intern(db, 1, 'pending');
  await intern(db, 2);
  const id = await place(db, 'A');
  await assert.rejects(claim(db, 1, id), /not_active/);
  await assert.rejects(claim(db, 3, id), /not_active/);
  assert.equal((await claim(db, 2, '00000000-0000-4000-8000-0000000000ff')).rows.length, 0);
});

test('the new functions are closed to app users', async () => {
  const db = await database();
  await place(db, 'A');
  await db.exec('SET ROLE authenticated');
  await assert.rejects(db.query('SELECT * FROM public.photo_pick_list(10)'), /permission denied/);
  await assert.rejects(db.query(`SELECT * FROM public.claim_place(1, '00000000-0000-4000-8000-000000000001')`), /permission denied/);
  await db.exec('RESET ROLE');
});
