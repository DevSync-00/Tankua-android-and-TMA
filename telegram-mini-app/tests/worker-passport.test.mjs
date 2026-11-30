import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import test from 'node:test';

const worker = (await import('../server/worker-template.js')).default;
const sessionSecret = 'a-production-session-secret-with-more-than-32-bytes';
const userId = '7864c70e-43e8-4ded-85b5-63395076899a';
const env = {
  SUPABASE_URL: 'https://db.example',
  SUPABASE_SERVICE_ROLE_KEY: 'service-role',
  TELEGRAM_BOT_TOKEN: '123456:test-bot-token',
  SESSION_SECRET: sessionSecret,
  APP_ORIGIN: 'https://tankua.example',
};
const passport = { holder: { name: 'Ana' }, cards: [{ id: 'c1', travelled_on: '2026-03-10T06:00:00Z' }], stamps: [] };

function signed(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${body}.${createHmac('sha256', sessionSecret).update(body).digest('base64url')}`;
}
const cookie = () => `tankua_session=${signed({ uid: userId, tid: '99887766', exp: Math.floor(Date.now() / 1000) + 60 })}`;

const calls = [];
globalThis.fetch = async (url, options = {}) => {
  const { pathname } = new URL(String(url));
  calls.push({ pathname, body: options.body ? JSON.parse(options.body) : null });
  if (pathname === '/rest/v1/rpc/get_passport_for_user') return Response.json(passport);
  throw new Error(`Unexpected fetch ${pathname}`);
};

const call = (path, init = {}) => worker.fetch(new Request(`https://tankua.example${path}`, init), env);

test('the passport needs a signed-in traveller', async () => {
  const response = await call('/api/passport');
  assert.equal(response.status, 401);
});

test('the passport is read for the session user only', async () => {
  calls.length = 0;
  const response = await call('/api/passport', { headers: { cookie: cookie() } });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { passport });
  assert.deepEqual(calls, [{ pathname: '/rest/v1/rpc/get_passport_for_user', body: { p_user_id: userId } }]);
});

async function printLink(year) {
  const response = await call('/api/passport/print-link', {
    method: 'POST',
    headers: { cookie: cookie(), origin: env.APP_ORIGIN, 'content-type': 'application/json' },
    body: JSON.stringify({ year }),
  });
  return { response, body: await response.json() };
}

test('a print link opens the printable passport for ten minutes without the session cookie', async () => {
  const { response, body } = await printLink(2026);
  assert.equal(response.status, 200);
  const url = new URL(body.url);
  assert.equal(url.origin, env.APP_ORIGIN);
  assert.equal(url.pathname, '/passport-print');

  calls.length = 0;
  const data = await call(`/api/passport/print-data?token=${encodeURIComponent(url.searchParams.get('token'))}`);
  assert.equal(data.status, 200);
  assert.deepEqual(await data.json(), { passport, year: 2026 });
  assert.deepEqual(calls[0].body, { p_user_id: userId });
});

test('print links refuse bad years', async () => {
  for (const year of [1999, 'abc', 3000, null]) {
    const { response } = await printLink(year);
    assert.equal(response.status, 400, String(year));
  }
});

test('print data refuses expired, forged and session tokens', async () => {
  const now = Math.floor(Date.now() / 1000);
  const expired = signed({ uid: userId, year: 2026, purpose: 'passport-print', exp: now - 1 });
  const session = signed({ uid: userId, tid: '99887766', exp: now + 60 });
  const valid = signed({ uid: userId, year: 2026, purpose: 'passport-print', exp: now + 60 });
  const forged = `${valid.split('.')[0]}.${'A'.repeat(43)}`;
  for (const token of [expired, session, forged, 'garbage', '']) {
    const response = await call(`/api/passport/print-data?token=${encodeURIComponent(token)}`);
    assert.equal(response.status, 401, token.slice(0, 12));
  }
});

test('print links are not issued to other origins', async () => {
  const response = await call('/api/passport/print-link', {
    method: 'POST',
    headers: { cookie: cookie(), origin: 'https://evil.example', 'content-type': 'application/json' },
    body: JSON.stringify({ year: 2026 }),
  });
  assert.equal(response.status, 403);
});
