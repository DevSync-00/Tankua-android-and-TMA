import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const root = new URL('../../', import.meta.url);
const stub = readFileSync(new URL('tests/db/supabase-stub.sql', root), 'utf8');
const migration = readFileSync(new URL('supabase/migrations/20261206000000_intern_photo_bot.sql', root), 'utf8');

async function database() {
  const db = new PGlite();
  await db.exec(stub);
  // Production stores destination images as TEXT[]; the shared stub uses JSONB.
  await db.exec(`ALTER TABLE public.destinations ALTER COLUMN images DROP DEFAULT;
    ALTER TABLE public.destinations ALTER COLUMN images TYPE TEXT[] USING '{}'::TEXT[];
    ALTER TABLE public.destinations ALTER COLUMN images SET DEFAULT '{}';`);
  await db.exec(migration);
  return db;
}

const one = async (db, sql, params) => (await db.query(sql, params)).rows[0];

async function place(db, name, rank, priority = 3, images = []) {
  const { id } = await one(db, `INSERT INTO public.destinations (name, city, region, images)
    VALUES ($1, 'Addis Ababa', 'Addis Ababa', $2) RETURNING id`, [name, images]);
  await db.query(`INSERT INTO public.photo_queue (destination_id, priority, rank, reason) VALUES ($1, $2, $3, 'Test reason')`, [id, priority, rank]);
  return id;
}

async function intern(db, id, status = 'active') {
  await db.query(`INSERT INTO public.photo_interns (telegram_id, display_name, status) VALUES ($1, $2, $3)`, [id, `Intern ${id}`, status]);
}

const claim = (db, internId) => db.query(`SELECT * FROM public.claim_next_place($1)`, [internId]);

test('claim_next_place hands out places in rank order', async () => {
  const db = await database();
  const first = await place(db, 'First', 1);
  const second = await place(db, 'Second', 2);
  await intern(db, 1);
  await intern(db, 2);
  assert.equal((await claim(db, 1)).rows[0].destination_id, first);
  assert.equal((await claim(db, 2)).rows[0].destination_id, second);
});

test('a place with an open claim is not given to a second intern', async () => {
  const db = await database();
  const only = await place(db, 'Only', 1);
  await intern(db, 1);
  await intern(db, 2);
  assert.equal((await claim(db, 1)).rows[0].destination_id, only);
  assert.equal((await claim(db, 2)).rows.length, 0);
});

test('two claims for one place cannot both be open', async () => {
  const db = await database();
  const only = await place(db, 'Only', 1);
  await intern(db, 1);
  await intern(db, 2);
  await claim(db, 1);
  await assert.rejects(db.query(`INSERT INTO public.photo_claims (destination_id, intern_id) VALUES ($1, 2)`, [only]));
});

test('an intern holds at most two working claims', async () => {
  const db = await database();
  await place(db, 'A', 1); await place(db, 'B', 2); await place(db, 'C', 3);
  await intern(db, 1);
  await claim(db, 1); await claim(db, 1);
  await assert.rejects(claim(db, 1), /too_many_claims/);
});

test('a submitted claim no longer counts towards the limit', async () => {
  const db = await database();
  await place(db, 'A', 1); await place(db, 'B', 2); const c = await place(db, 'C', 3);
  await intern(db, 1);
  const { rows } = await claim(db, 1);
  await claim(db, 1);
  await db.query(`UPDATE public.photo_claims SET status = 'submitted' WHERE id = $1`, [rows[0].claim_id]);
  assert.equal((await claim(db, 1)).rows[0].destination_id, c);
});

test('only active interns can claim', async () => {
  const db = await database();
  await place(db, 'A', 1);
  await intern(db, 1, 'pending');
  await intern(db, 2, 'blocked');
  await assert.rejects(claim(db, 1), /not_active/);
  await assert.rejects(claim(db, 2), /not_active/);
  await assert.rejects(claim(db, 3), /not_active/);
});

test('a claim with no activity for three days goes back into the pool', async () => {
  const db = await database();
  const only = await place(db, 'Only', 1);
  await intern(db, 1);
  await intern(db, 2);
  const { rows } = await claim(db, 1);
  await db.query(`UPDATE public.photo_claims SET last_activity_at = NOW() - INTERVAL '4 days' WHERE id = $1`, [rows[0].claim_id]);
  assert.equal((await claim(db, 2)).rows[0].destination_id, only);
  assert.equal((await one(db, `SELECT status FROM public.photo_claims WHERE id = $1`, [rows[0].claim_id])).status, 'released');
});

test('approved and no-photo places are never handed out again', async () => {
  const db = await database();
  const a = await place(db, 'A', 1);
  const b = await place(db, 'B', 2);
  const c = await place(db, 'C', 3);
  await intern(db, 1);
  await intern(db, 2);
  await db.query(`INSERT INTO public.photo_claims (destination_id, intern_id, status) VALUES ($1, 1, 'approved'), ($2, 1, 'no_photo')`, [a, b]);
  assert.equal((await claim(db, 2)).rows[0].destination_id, c);
});

test('approve_photo_claim puts the new photos first and marks the claim approved', async () => {
  const db = await database();
  const id = await place(db, 'Adadi', 1, 3, ['https://example.com/old.jpg']);
  await intern(db, 1);
  const { rows } = await claim(db, 1);
  await db.query(`UPDATE public.photo_claims SET status = 'submitted' WHERE id = $1`, [rows[0].claim_id]);
  await db.query(`SELECT public.approve_photo_claim($1, ARRAY['https://x/1.jpg','https://x/2.jpg'])`, [rows[0].claim_id]);
  assert.deepEqual((await one(db, `SELECT images FROM public.destinations WHERE id = $1`, [id])).images,
    ['https://x/1.jpg', 'https://x/2.jpg', 'https://example.com/old.jpg']);
  const after = await one(db, `SELECT status, reviewed_at FROM public.photo_claims WHERE id = $1`, [rows[0].claim_id]);
  assert.equal(after.status, 'approved');
  assert.ok(after.reviewed_at);
});

test('approve_photo_claim refuses a claim that is not waiting for review, and does not repeat photos', async () => {
  const db = await database();
  const id = await place(db, 'Adadi', 1);
  await intern(db, 1);
  const { rows } = await claim(db, 1);
  await assert.rejects(db.query(`SELECT public.approve_photo_claim($1, ARRAY['https://x/1.jpg'])`, [rows[0].claim_id]), /not_submitted/);
  await db.query(`UPDATE public.photo_claims SET status = 'submitted' WHERE id = $1`, [rows[0].claim_id]);
  await db.query(`UPDATE public.destinations SET images = ARRAY['https://x/1.jpg'] WHERE id = $1`, [id]);
  await db.query(`SELECT public.approve_photo_claim($1, ARRAY['https://x/1.jpg'])`, [rows[0].claim_id]);
  assert.deepEqual((await one(db, `SELECT images FROM public.destinations WHERE id = $1`, [id])).images, ['https://x/1.jpg']);
});

test('the bot tables and functions are closed to app users', async () => {
  const db = await database();
  await place(db, 'A', 1);
  await db.exec('SET ROLE authenticated');
  await assert.rejects(db.query('SELECT * FROM public.photo_claims'), /permission denied/);
  await assert.rejects(db.query('SELECT * FROM public.photo_queue'), /permission denied/);
  await assert.rejects(db.query('SELECT * FROM public.claim_next_place(1)'), /permission denied/);
  await db.exec('RESET ROLE');
});

test('progress_counts groups every queued place by priority and status', async () => {
  const db = await database();
  await place(db, 'A', 1, 3); await place(db, 'B', 2, 3); await place(db, 'C', 3, 4);
  await intern(db, 1);
  const { rows } = await claim(db, 1);
  await db.query(`UPDATE public.photo_claims SET status = 'submitted' WHERE id = $1`, [rows[0].claim_id]);
  const counts = (await db.query(`SELECT priority, status, count FROM public.progress_counts() ORDER BY priority, status`)).rows;
  assert.deepEqual(counts.map((r) => [r.priority, r.status, Number(r.count)]), [[3, 'open', 1], [3, 'submitted', 1], [4, 'open', 1]]);
});
