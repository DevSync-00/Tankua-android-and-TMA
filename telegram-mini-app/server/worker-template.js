const files = new Map(globalThis.__TANKUA_ASSET_MANIFEST__ || []);
const SESSION_COOKIE = 'tankua_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;
const TELEGRAM_MAX_AGE_SECONDS = 5 * 60;
const BOOKING_UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const BOOKING_TRIP_SELECT = 'scheduled_trip:trips(status,departure_date,return_date,duration_minutes,revised_end_at,closeout_reason)';

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'strict-origin-when-cross-origin',
      ...extraHeaders,
    },
  });
}

function readableError(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map(readableError).filter(Boolean).join(', ');
  if (typeof value === 'object') {
    return Object.entries(value)
      .map(([field, detail]) => {
        const message = readableError(detail);
        return message ? `${field}: ${message}` : '';
      })
      .filter(Boolean)
      .join('; ');
  }
  return String(value);
}

function base64url(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

function decodeBase64url(value) {
  const padded = value.replaceAll('-', '+').replaceAll('_', '/') + '==='.slice((value.length + 3) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}

function hex(bytes) {
  return [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

async function sha256(value) {
  return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))));
}

function constantTimeEqual(a, b) {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let index = 0; index < a.length; index += 1) mismatch |= a.charCodeAt(index) ^ b.charCodeAt(index);
  return mismatch === 0;
}

async function hmac(secret, value) {
  const key = await crypto.subtle.importKey(
    'raw',
    typeof secret === 'string' ? new TextEncoder().encode(secret) : secret,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value)));
}

async function verifyTelegramInitData(initData, botToken) {
  if (!initData || initData.length > 8192) throw new Error('Missing Telegram launch data');
  const params = new URLSearchParams(initData);
  const suppliedHash = params.get('hash');
  const authDate = Number(params.get('auth_date'));
  if (!suppliedHash || !authDate) throw new Error('Incomplete Telegram launch data');
  const age = Math.floor(Date.now() / 1000) - authDate;
  if (age < -30 || age > TELEGRAM_MAX_AGE_SECONDS) throw new Error('Telegram launch data has expired');
  params.delete('hash');
  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');
  const secretKey = await hmac('WebAppData', botToken);
  const calculatedHash = hex(await hmac(secretKey, dataCheckString));
  if (!constantTimeEqual(calculatedHash, suppliedHash.toLowerCase())) throw new Error('Invalid Telegram signature');
  const user = JSON.parse(params.get('user') || 'null');
  if (!user?.id || !Number.isSafeInteger(Number(user.id))) throw new Error('Telegram user is missing');
  return user;
}

async function signSession(payload, secret) {
  const encoded = base64url(new TextEncoder().encode(JSON.stringify(payload)));
  return `${encoded}.${base64url(await hmac(secret, encoded))}`;
}

async function readSession(request, env) {
  const cookie = request.headers.get('cookie') || '';
  const raw = cookie.split(';').map(item => item.trim()).find(item => item.startsWith(`${SESSION_COOKIE}=`))?.slice(SESSION_COOKIE.length + 1);
  if (!raw) return null;
  const [encoded, signature] = raw.split('.');
  if (!encoded || !signature) return null;
  const expected = base64url(await hmac(env.SESSION_SECRET, encoded));
  if (!constantTimeEqual(expected, signature)) return null;
  const payload = JSON.parse(new TextDecoder().decode(decodeBase64url(encoded)));
  if (!payload?.uid || !payload?.tid || payload.exp < Math.floor(Date.now() / 1000)) return null;
  return payload;
}

function requireEnvironment(env) {
  const keys = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'TELEGRAM_BOT_TOKEN', 'SESSION_SECRET'];
  const missing = keys.filter(key => !env[key]);
  if (missing.length) throw new Error(`Server configuration missing: ${missing.join(', ')}`);
}

async function supabase(env, path, { method = 'GET', body, headers = {} } = {}) {
  const response = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      'content-type': 'application/json',
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    const error = new Error(data?.message || data?.hint || `Database request failed (${response.status})`);
    error.status = response.status;
    error.code = data?.code;
    throw error;
  }
  return data;
}

async function supabaseAll(env, path, pageSize = 1000) {
  const rows = [];

  for (let offset = 0; ; offset += pageSize) {
    const page = await supabase(env, path, {
      headers: { Range: `${offset}-${offset + pageSize - 1}` },
    });

    if (!Array.isArray(page)) return page;
    rows.push(...page);
    if (page.length < pageSize) return rows;
  }
}

async function resolveTelegramAuthUser(env, initData, telegram) {
  const response = await fetch(`${env.SUPABASE_URL}/functions/v1/telegram-auth`, {
    method: 'POST',
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      init_data: initData,
      verified_telegram_user: telegram,
      verified_at: Math.floor(Date.now() / 1000),
    }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || !payload?.session?.user?.id) {
    console.error(JSON.stringify({
      event: 'telegram_auth_edge_failed',
      status: response.status,
      code: payload?.code || 'UNKNOWN',
      internal_error: payload?.internal_error || null,
    }));
    throw new Error(payload?.error || 'Unable to resolve the shared Telegram account');
  }
  return payload.session.user.id;
}

async function auditTelegramAuth(request, env, { telegramId = null, userId = null, success, reason = null }) {
  try {
    const ip = request.headers.get('cf-connecting-ip') || '';
    await supabase(env, 'telegram_auth_events', {
      method: 'POST',
      body: {
        telegram_id: telegramId,
        user_id: userId,
        success,
        failure_reason: reason ? String(reason).slice(0, 240) : null,
        ip_hash: ip ? await sha256(`${env.SESSION_SECRET}:${ip}`) : null,
        user_agent: (request.headers.get('user-agent') || '').slice(0, 500),
      },
      headers: { Prefer: 'return=minimal' },
    });
  } catch (error) {
    console.error(JSON.stringify({ event: 'telegram_auth_audit_failed', message: error.message }));
  }
}

function safeUser(user) {
  return {
    id: user.id,
    name: user.name || '',
    email: user.email || '',
    phone_number: user.phone_number || '',
    emergency_contact: user.emergency_contact || '',
    location: user.location || '',
    telegram_username: user.telegram_username || '',
    telegram_photo_url: user.telegram_photo_url || '',
    profile_photo_url: user.profile_photo_url || '',
    photo_url: user.profile_photo_url || user.telegram_photo_url || '',
    referral_code: user.referral_code || '',
  };
}

async function authenticate(request, env) {
  const body = await request.json();
  let telegram;
  try {
    telegram = await verifyTelegramInitData(body.initData, env.TELEGRAM_BOT_TOKEN);
  } catch (error) {
    await auditTelegramAuth(request, env, { success: false, reason: error.message });
    throw error;
  }
  const telegramId = Number(telegram.id);
  const name = [telegram.first_name, telegram.last_name].filter(Boolean).join(' ').slice(0, 120);
  const profile = {
    telegram_id: telegramId,
    telegram_username: telegram.username || null,
    telegram_photo_url: telegram.photo_url || null,
    telegram_language_code: telegram.language_code || null,
    name: name || 'Telegram User',
    phone_number: `telegram:${telegramId}`,
    last_login_at: new Date().toISOString(),
  };
  // The Edge Function owns Telegram -> Supabase Auth identity resolution.
  // Both the native app and TMA therefore receive the same canonical UUID.
  const canonicalUserId = await resolveTelegramAuthUser(env, body.initData, telegram);
  const existing = await supabase(
    env,
    `users?select=id&id=eq.${canonicalUserId}&limit=1`,
  );
  let users;
  if (existing?.[0]?.id) {
    const loginUpdate = {
      telegram_id: profile.telegram_id,
      telegram_username: profile.telegram_username,
      telegram_photo_url: profile.telegram_photo_url,
      telegram_language_code: profile.telegram_language_code,
      last_login_at: profile.last_login_at,
    };
    users = await supabase(
      env,
      `users?id=eq.${existing[0].id}&select=id,name,email,phone_number,emergency_contact,location,telegram_id,telegram_username,telegram_photo_url,profile_photo_url,referral_code`,
      { method: 'PATCH', body: loginUpdate, headers: { Prefer: 'return=representation' } },
    );
  } else {
    users = await supabase(
      env,
      'users?select=id,name,email,phone_number,emergency_contact,location,telegram_id,telegram_username,telegram_photo_url,profile_photo_url,referral_code',
      { method: 'POST', body: { id: canonicalUserId, ...profile }, headers: { Prefer: 'return=representation' } },
    );
  }
  const user = users?.[0];
  if (!user) throw new Error('Unable to create Telegram profile');
  const now = Math.floor(Date.now() / 1000);
  // The launch parameter is part of the Telegram payload verified above.
  const launch = new URLSearchParams(body.initData).get('start_param')?.match(
    /^trip_([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:_(telegram|whatsapp|instagram))?$/i,
  );
  const launchTripId = launch?.[1]?.toLowerCase() ?? null;
  const promotion = launch?.[2] ? { tripId: launchTripId, channel: launch[2].toLowerCase() } : undefined;
  const token = await signSession({ uid: user.id, tid: String(telegramId), iat: now, exp: now + SESSION_TTL_SECONDS, promotion }, env.SESSION_SECRET);
  await auditTelegramAuth(request, env, { telegramId, userId: user.id, success: true });
  return json(
    { user: safeUser(user), launchTripId },
    200,
    { 'set-cookie': `${SESSION_COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL_SECONDS}` },
  );
}

async function getCatalog(env, session) {
  const [destinations, trips, providers, stations, links, interests] = await Promise.all([
    supabaseAll(env, 'destinations?select=id,name,description,region,city,distance,images,tags,category,location,is_featured,is_popular&order=name.asc'),
    supabaseAll(env, `trips?select=id,destination_id,provider_id,trip_type,departure_date,return_date,price,currency,available_seats,max_seats,summary,itinerary,duration_minutes,transportation_type,difficulty_level,inclusions,exclusions,meeting_instructions,what_to_bring,cancellation_policy,status,minimum_interest,interest_count&status=in.(active,upcoming,collecting_interest)&departure_date=gt.${encodeURIComponent(new Date().toISOString())}&order=departure_date.asc,id.asc`),
    supabase(env, 'providers?select=id,name,description,logo_url,rating,total_trips&status=eq.active&order=name.asc'),
    supabase(env, 'pickup_stations?select=id,provider_id,name,city,address,lat,lng,is_active,is_address_pickup&is_active=eq.true&order=name.asc'),
    supabase(env, 'trip_pickup_stations?select=trip_id,station_id,pickup_time,extra_price'),
    session
      ? supabaseAll(env, `trip_interests?select=trip_id,seats,pickup_station_id,pickup_address,booking_id&user_id=eq.${encodeURIComponent(session.uid)}&order=trip_id.asc`)
      : [],
  ]);
  const activeProviders = new Set(providers.map(provider => provider.id));
  const pledges = new Map(interests.map(interest => [interest.trip_id, interest]));
  const catalogTrips = trips
    .filter(trip => trip.status !== 'collecting_interest' || activeProviders.has(trip.provider_id))
    .map(trip => {
      const pledge = pledges.get(trip.id);
      return {
        ...trip,
        interested: Boolean(pledge),
        pledged_seats: pledge ? pledge.seats ?? 1 : null,
        pledged_pickup_station_id: pledge?.pickup_station_id ?? null,
        pledged_pickup_address: pledge?.pickup_address ?? null,
        reserved_booking_id: pledge?.booking_id ?? null,
      };
    });
  const catalogDestinations = destinations.map(destination => {
    const pricedTrips = catalogTrips.filter(trip =>
      trip.destination_id === destination.id && trip.status !== 'collecting_interest' &&
      trip.price != null && Number.isFinite(Number(trip.price)),
    );
    const currencies = new Set(pricedTrips.map(trip => trip.currency ?? 'ETB'));
    const currency = currencies.size === 1 ? currencies.values().next().value : null;
    return {
      ...destination,
      price: currency ? Math.min(...pricedTrips.map(trip => Number(trip.price))) : null,
      currency,
      is_verified: true,
    };
  });
  const catalogProviders = providers.map(provider => ({
    ...provider,
    logo_url: provider.logo_url ? `/api/providers/${provider.id}/logo` : null,
  }));
  return json({ destinations: catalogDestinations, trips: catalogTrips, providers: catalogProviders, stations, trip_pickup_stations: links });
}

async function getProviderLogo(providerId, env) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(providerId)) {
    return json({ error: 'Invalid provider' }, 400);
  }
  const providers = await supabase(env, `providers?select=logo_url&id=eq.${providerId}&limit=1`);
  const logoUrl = providers?.[0]?.logo_url;
  if (!logoUrl) return json({ error: 'Provider logo not found' }, 404);
  const logoResponse = await fetch(logoUrl);
  if (!logoResponse.ok) return json({ error: 'Provider logo unavailable' }, 502);
  const contentType = logoResponse.headers.get('content-type') || '';
  if (!contentType.startsWith('image/')) return json({ error: 'Invalid provider logo' }, 502);
  return new Response(logoResponse.body, {
    status: 200,
    headers: {
      'content-type': contentType,
      'cache-control': 'public, max-age=3600, stale-while-revalidate=86400',
      'x-content-type-options': 'nosniff',
    },
  });
}

async function getBookings(session, env) {
  if (env.CHAPA_SECRET_KEY) {
    const attempts = await supabase(env, 'rpc/list_closeout_payment_checks', {
      method: 'POST', body: { p_user_id: session.uid },
    });
    await Promise.allSettled(attempts.map(({ transaction_ref }) => verifyPayment(transaction_ref, env, session.uid, true)));
    // Top-ups paid by a traveler who left before returning from checkout.
    const pendingChanges = await supabase(env, 'rpc/list_pending_change_payments', {
      method: 'POST', body: { p_user_id: session.uid },
    }).catch(() => []);
    await Promise.allSettled((pendingChanges || []).map(({ transaction_ref }) => verifyPayment(transaction_ref, env, session.uid)));
  }
  await supabase(env, 'rpc/delete_expired_unpaid_bookings', { method: 'POST', body: {} });
  const bookings = await supabase(
    env,
    `bookings?select=*,${BOOKING_TRIP_SELECT},refunds(status,amount,currency)&user_id=eq.${session.uid}&order=created_at.desc`,
  );
  return json({ bookings });
}

function validatePassengers(passengers, seats) {
  if (!Array.isArray(passengers) || passengers.length !== seats) throw new Error('Passenger count must match seats');
  return passengers.map(passenger => {
    const name = String(passenger?.name || '').trim().slice(0, 120);
    const age = Number(passenger?.age);
    if (name.length < 2 || !Number.isInteger(age) || age < 1 || age > 120) throw new Error('Invalid passenger details');
    return { name, age };
  });
}

async function createBooking(request, session, env) {
  const body = await request.json();
  const seats = Number(body.seats);
  if (!Number.isInteger(seats) || seats < 1 || seats > 8) throw new Error('Seats must be between 1 and 8');
  if (![body.trip_id, body.station_id, body.idempotency_key].every(value => typeof value === 'string' && BOOKING_UUID_PATTERN.test(value))) throw new Error('Invalid booking identifiers');
  const passengers = validatePassengers(body.passengers, seats);
  const pickupAddress = typeof body.pickup_address === 'string' ? body.pickup_address.trim() : null;
  if (body.pickup_address != null && (!pickupAddress || pickupAddress.length < 5 || pickupAddress.length > 240)) {
    return json({ error: 'Enter a pickup address between 5 and 240 characters' }, 400);
  }
  const payload = {
    p_user_id: session.uid,
    p_trip_id: body.trip_id,
    p_station_id: body.station_id,
    p_seats: seats,
    p_passengers: passengers,
    p_idempotency_key: body.idempotency_key,
    p_pickup_address: pickupAddress,
  };
  const promotion = session.promotion;
  let booking;
  if (promotion?.tripId === body.trip_id.toLowerCase()) {
    try {
      booking = await supabase(env, 'rpc/create_promoted_miniapp_booking', {
        method: 'POST', body: { ...payload, p_channel: promotion.channel },
      });
    } catch (error) {
      // During a staged rollout, the booking flow can precede the database migration.
      if (error.code !== 'PGRST202') throw error;
    }
  }
  booking ??= await supabase(env, 'rpc/create_miniapp_booking', { method: 'POST', body: payload });
  return json({ booking: Array.isArray(booking) ? booking[0] : booking }, 201);
}

async function expressTripInterest(request, tripId, session, env) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tripId)) {
    return json({ error: 'Invalid trip' }, 400);
  }
  const body = await request.json().catch(() => ({}));
  const seats = body?.seats === undefined ? 1 : body.seats;
  if (!Number.isInteger(seats) || seats < 1 || seats > 8) return json({ error: 'Choose between 1 and 8 seats' }, 400);
  const pickupStationId = body?.pickup_station_id ?? null;
  if (pickupStationId !== null && (typeof pickupStationId !== 'string' || !BOOKING_UUID_PATTERN.test(pickupStationId))) {
    return json({ error: 'Choose a pickup point offered for this trip' }, 400);
  }
  const pickupAddress = typeof body?.pickup_address === 'string' ? body.pickup_address.trim().slice(0, 240) : null;
  const interest = await supabase(env, 'rpc/express_trip_interest_for_user', {
    method: 'POST',
    body: {
      p_trip_id: tripId,
      p_user_id: session.uid,
      p_seats: seats,
      p_pickup_station_id: pickupStationId,
      p_pickup_address: pickupAddress || null,
    },
  });
  return json({ interest });
}

async function initializePayment(request, session, env) {
  const { booking_id } = await request.json();
  if (typeof booking_id !== 'string' || !BOOKING_UUID_PATTERN.test(booking_id)) return json({ error: 'Invalid booking' }, 400);
  const bookings = await supabase(env, `bookings?select=id,total_price,currency,status,payment_status,payment_deadline,${BOOKING_TRIP_SELECT}&user_id=eq.${session.uid}&id=eq.${booking_id}&limit=1`);
  const booking = bookings?.[0];
  if (!booking) return json({ error: 'Booking not found' }, 404);
  if (booking.payment_status === 'paid') return json({ error: 'Booking is already paid' }, 409);
  if (booking.status !== 'confirmed' || booking.payment_status !== 'pending') {
    return json({ error: 'This booking is unavailable for payment' }, 409);
  }
  const trip = booking.scheduled_trip;
  const now = Date.now();
  if (!trip || !(Date.parse(trip.departure_date) > now)) return json({ error: 'This trip is unavailable for payment' }, 409);
  if (trip.status === 'upcoming') return json({ error: 'Payment opens when this trip becomes active' }, 409);
  if (trip.status !== 'active') return json({ error: 'This trip is unavailable for payment' }, 409);
  if (!(Date.parse(booking.payment_deadline) > now)) return json({ error: 'There is no open payment window for this booking' }, 409);
  if (!env.CHAPA_SECRET_KEY || !env.APP_ORIGIN) throw new Error('Payment service is not configured');

  const currency = booking.currency ?? 'ETB';
  const txRef = `tankua-${crypto.randomUUID()}`;
  const transactionPath = `payment_transactions?transaction_ref=eq.${encodeURIComponent(txRef)}`;
  const headers = { Prefer: 'return=minimal' };
  await supabase(env, 'payment_transactions', {
    method: 'POST',
    body: {
      booking_id: booking.id,
      user_id: session.uid,
      amount: booking.total_price,
      currency,
      payment_method: 'chapa',
      transaction_ref: txRef,
      status: 'pending',
    },
    headers,
  });

  const checkoutUrl = await openChapaCheckout(env, txRef, booking.total_price, currency, 'Trip booking payment');
  return json({ checkout_url: checkoutUrl, transaction_ref: txRef });
}

// Opens a Chapa checkout for a payment_transactions row that already exists.
async function openChapaCheckout(env, txRef, amount, currency, description) {
  const transactionPath = `payment_transactions?transaction_ref=eq.${encodeURIComponent(txRef)}`;
  const headers = { Prefer: 'return=minimal' };
  let checkoutUrl;
  try {
    const response = await fetch('https://api.chapa.co/v1/transaction/initialize', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.CHAPA_SECRET_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        amount: Number(amount).toFixed(2),
        currency,
        email: 'payments@tankua.co',
        first_name: 'Tankua',
        last_name: 'Traveler',
        tx_ref: txRef,
        callback_url: `${env.APP_ORIGIN}/api/webhooks/chapa`,
        return_url: `${env.APP_ORIGIN}/?payment_return=1&tx_ref=${encodeURIComponent(txRef)}`,
        customization: { title: 'Tankua Booking', description },
      }),
    });
    const result = await response.json();
    checkoutUrl = result.data?.checkout_url;
    if (!response.ok || result.status !== 'success' || !checkoutUrl) {
      const details = readableError(result.message || result.errors || result.data);
      console.error(JSON.stringify({
        event: 'chapa_initialize_failed',
        status: response.status,
        details: details || 'No error details returned',
      }));
      const error = new Error(details || 'Unable to initialize payment');
      error.status = response.status >= 500 ? 502 : 400;
      throw error;
    }
  } catch (error) {
    await supabase(env, `${transactionPath}&status=eq.pending`, {
      method: 'PATCH',
      body: { status: 'failed', error_message: error.message },
      headers,
    }).catch(updateError => console.error('Failed to update payment attempt:', updateError.message));
    throw error;
  }

  await supabase(env, transactionPath, {
    method: 'PATCH',
    body: { checkout_url: checkoutUrl },
    headers,
  });
  return checkoutUrl;
}

// Booking changes: quote (apply false) or apply. Travelers never pass a top-up amount.
function changeParams(bookingId, session, change) {
  const c = change && typeof change === 'object' ? change : {};
  const id = value => (typeof value === 'string' && BOOKING_UUID_PATTERN.test(value) ? value : null);
  return {
    p_booking_id: bookingId,
    p_user_id: session.uid,
    p_action: ['pickup', 'seats', 'reschedule'].includes(c.action) ? c.action : null,
    p_seats: Number.isInteger(c.seats) ? c.seats : null,
    p_trip_id: id(c.trip_id),
    p_station_id: id(c.station_id),
    p_pickup_address: typeof c.pickup_address === 'string' ? c.pickup_address.trim().slice(0, 240) || null : null,
  };
}

async function changeBooking(request, bookingId, session, env) {
  const body = await request.json().catch(() => ({}));
  const params = changeParams(bookingId, session, body.change);
  if (!params.p_action) return json({ error: 'Choose what to change' }, 400);
  const result = await supabase(env, 'rpc/change_booking_for_user', {
    method: 'POST',
    body: { ...params, p_apply: body.apply === true },
  });
  return json({ change: result });
}

async function startChangePayment(request, bookingId, session, env) {
  if (!env.CHAPA_SECRET_KEY || !env.APP_ORIGIN) throw new Error('Payment service is not configured');
  const body = await request.json().catch(() => ({}));
  const params = changeParams(bookingId, session, body.change);
  if (!params.p_action) return json({ error: 'Choose what to change' }, 400);
  const payment = await supabase(env, 'rpc/create_change_payment_for_user', { method: 'POST', body: params });
  const checkoutUrl = await openChapaCheckout(env, payment.transaction_ref, payment.amount, payment.currency, 'Booking change payment');
  return json({ checkout_url: checkoutUrl, transaction_ref: payment.transaction_ref, amount: payment.amount, currency: payment.currency });
}

async function verifyPayment(txRef, env, expectedUserId = null, closeout = false) {
  if (!env.CHAPA_SECRET_KEY) throw new Error('Payment service is not configured');
  const transactions = await supabase(env, `payment_transactions?select=*&transaction_ref=eq.${encodeURIComponent(txRef)}&limit=1`);
  const transaction = transactions?.[0];
  if (!transaction) return json({ error: 'Transaction not found' }, 404);
  if (expectedUserId && transaction.user_id !== expectedUserId) return json({ error: 'Transaction not found' }, 404);
  const response = await fetch(`https://api.chapa.co/v1/transaction/verify/${encodeURIComponent(txRef)}`, {
    headers: { authorization: `Bearer ${env.CHAPA_SECRET_KEY}` },
    signal: AbortSignal.timeout(5000),
  });
  const result = await response.json();
  const paid = response.ok && result.status === 'success' && ['success', 'successful'].includes(result.data?.status);
  const matches = Number(result.data?.amount) === Number(transaction.amount) &&
    result.data?.currency === (transaction.currency ?? 'ETB') &&
    result.data?.tx_ref === txRef;
  if (paid && matches && transaction.purpose === 'change') {
    const outcome = await supabase(env, 'rpc/complete_change_payment', {
      method: 'POST',
      body: { p_transaction_ref: txRef, p_provider_response: result.data },
    });
    return json({
      paid: true, status: 'paid', booking_id: transaction.booking_id, purpose: 'change',
      applied: Boolean(outcome?.applied), reason: outcome?.reason ?? null,
    });
  }
  if (paid && matches) {
    await Promise.all([
      supabase(env, `payment_transactions?transaction_ref=eq.${encodeURIComponent(txRef)}`, {
        method: 'PATCH',
        body: { status: 'success', verified_at: new Date().toISOString(), verified_by: 'api', provider_response: result.data, completed_at: new Date().toISOString() },
        headers: { Prefer: 'return=minimal' },
      }),
      supabase(env, `bookings?id=eq.${transaction.booking_id}&payment_status=eq.pending`, {
        method: 'PATCH',
        body: { payment_status: 'paid' },
        headers: { Prefer: 'return=minimal' },
      }),
    ]);
  } else if (closeout && !paid && ['pending', 'processing'].includes(transaction.status) &&
      (response.ok || response.status === 404)) {
    const cancelled = await fetch(`https://api.chapa.co/v1/transaction/cancel/${encodeURIComponent(txRef)}`, {
      method: 'PUT', headers: { authorization: `Bearer ${env.CHAPA_SECRET_KEY}` },
      signal: AbortSignal.timeout(5000),
    });
    if (cancelled.ok && (await cancelled.json()).status === 'success') {
      await supabase(env, `payment_transactions?transaction_ref=eq.${encodeURIComponent(txRef)}&status=in.(pending,processing)`, {
        method: 'PATCH', body: { status: 'cancelled' }, headers: { Prefer: 'return=minimal' },
      });
    }
  }
  return json({ paid: paid && matches, status: paid && matches ? 'paid' : transaction.status, booking_id: transaction.booking_id, purpose: transaction.purpose ?? 'booking' });
}

async function reviewCompletedBooking(request, session, env, bookingId) {
  const body = await request.json();
  const rating = Number(body.rating);
  const comment = String(body.comment ?? '').trim();
  if (!Number.isInteger(rating) || rating < 1 || rating > 5 || comment.length > 1000) {
    return json({ error: 'Choose a rating from 1 to 5 and keep your review under 1,000 characters.' }, 400);
  }
  const [booking] = await supabase(env, `bookings?select=id,trip_id,provider_id&id=eq.${bookingId}&user_id=eq.${session.uid}&status=eq.completed&payment_status=eq.paid`);
  if (!booking) return json({ error: 'This booking is not eligible for a review.' }, 409);
  await supabase(env, 'reviews?on_conflict=booking_id', {
    method: 'POST',
    headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
    body: { booking_id: booking.id, user_id: session.uid, trip_id: booking.trip_id, provider_id: booking.provider_id, rating, comment: comment || null },
  });
  return json({ success: true });
}

async function updateProfile(request, session, env) {
  const body = await request.json();
  const updates = {};
  const clean = (value, limit) => String(value || '').trim().slice(0, limit);
  if (body.name !== undefined) {
    updates.name = clean(body.name, 120);
    if (updates.name.length < 2) throw new Error('Name must contain at least 2 characters');
  }
  if (body.email !== undefined) {
    updates.email = clean(body.email, 254);
    if (updates.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updates.email)) throw new Error('Enter a valid email address');
  }
  if (body.phone_number !== undefined) {
    updates.phone_number = clean(body.phone_number, 32);
    if (updates.phone_number.length < 7) throw new Error('Enter a valid phone number');
  }
  if (body.emergency_contact !== undefined) updates.emergency_contact = clean(body.emergency_contact, 32);
  if (body.location !== undefined) updates.location = clean(body.location, 180);

  const users = await supabase(env, `users?id=eq.${session.uid}&select=id,name,email,phone_number,emergency_contact,location,telegram_username,telegram_photo_url,profile_photo_url,referral_code`, {
    method: 'PATCH',
    body: updates,
    headers: { Prefer: 'return=representation' },
  });
  return json({ user: safeUser(users?.[0] || {}) });
}

async function updateProfilePhoto(request, session, env) {
  const { data_url: dataUrl } = await request.json();
  const match = String(dataUrl || '').match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) throw new Error('Choose a JPG, PNG, or WebP image');
  if (match[2].length > 2800000) throw new Error('Profile image must be smaller than 2 MB');
  const extension = match[1] === 'jpeg' ? 'jpg' : match[1];
  const contentType = match[1] === 'jpeg' ? 'image/jpeg' : `image/${match[1]}`;
  const bytes = Uint8Array.from(atob(match[2]), character => character.charCodeAt(0));
  const objectPath = `${session.uid}/avatar.${extension}`;
  const upload = await fetch(`${env.SUPABASE_URL}/storage/v1/object/user-avatars/${objectPath}`, {
    method: 'POST',
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      'content-type': contentType,
      'x-upsert': 'true',
    },
    body: bytes,
  });
  if (!upload.ok) {
    const details = await upload.text();
    console.error(JSON.stringify({ event: 'profile_photo_upload_failed', status: upload.status, details }));
    throw new Error('Unable to upload profile photo');
  }
  const photoUrl = `${env.SUPABASE_URL}/storage/v1/object/public/user-avatars/${objectPath}?v=${Date.now()}`;
  const users = await supabase(env, `users?id=eq.${session.uid}&select=id,name,email,phone_number,emergency_contact,location,telegram_username,telegram_photo_url,profile_photo_url,referral_code`, {
    method: 'PATCH',
    body: { profile_photo_url: photoUrl },
    headers: { Prefer: 'return=representation' },
  });
  return json({ user: safeUser(users?.[0] || {}) });
}

async function getCloseFriends(session, env) {
  const relationships = await supabase(env, `close_friends?select=id,friend_user_id,created_at&user_id=eq.${session.uid}&order=created_at.desc`);
  const friendIds = relationships.map(item => item.friend_user_id).filter(Boolean);
  if (!friendIds.length) return [];
  const users = await supabase(env, `users?select=id,name,phone_number,telegram_username,telegram_photo_url,profile_photo_url&id=in.(${friendIds.join(',')})`);
  const usersById = new Map(users.map(user => [user.id, user]));
  return relationships.map(relationship => {
    const friend = usersById.get(relationship.friend_user_id) || {};
    return {
      id: relationship.id,
      friend_user_id: relationship.friend_user_id,
      name: friend.name || friend.telegram_username || 'Tankua traveler',
      phone: friend.phone_number?.startsWith('telegram:') ? '' : (friend.phone_number || ''),
      photo_url: friend.profile_photo_url || friend.telegram_photo_url || '',
      trips_together: 0,
      created_at: relationship.created_at,
    };
  });
}

async function getProfileOverview(session, env) {
  const [users, favorites, suggestions, friends, rewards, rewardTransactions, coupons, notifications, preferences] = await Promise.all([
    supabase(env, `users?select=id,name,email,phone_number,emergency_contact,location,telegram_username,telegram_photo_url,profile_photo_url,referral_code&id=eq.${session.uid}&limit=1`),
    supabase(env, `user_favorites?select=destination_id&user_id=eq.${session.uid}&order=created_at.desc`),
    supabase(env, `trip_suggestions?select=id,origin,destination,message,status,created_at&user_id=eq.${session.uid}&order=created_at.desc`),
    getCloseFriends(session, env),
    supabase(env, `rewards_points?select=current_points&user_id=eq.${session.uid}&limit=1`),
    supabase(env, `rewards_transactions?select=id,type,amount,description,created_at&user_id=eq.${session.uid}&order=created_at.desc&limit=20`),
    supabase(env, `promotions?select=id,code,name,description,discount_type,discount_value,valid_until&is_active=eq.true&valid_from=lte.${encodeURIComponent(new Date().toISOString())}&valid_until=gt.${encodeURIComponent(new Date().toISOString())}&order=valid_until.asc`),
    supabase(env, `notifications?select=id,title,message,type,is_read,created_at,data&recipient_type=eq.user&recipient_id=eq.${session.uid}&order=created_at.desc&limit=50`),
    supabase(env, `user_notification_preferences?select=push_enabled,sms_enabled&user_id=eq.${session.uid}&limit=1`),
  ]);
  const user = safeUser(users?.[0] || {});
  return json({
    user,
    favorites: favorites.map(item => item.destination_id),
    suggestions,
    friends,
    rewards: rewards?.[0] || { current_points: 0, total_earned: 0, total_redeemed: 0 },
    reward_transactions: rewardTransactions,
    coupons,
    payment_methods: [],
    notifications,
    notification_preferences: preferences?.[0] || { push_enabled: true, sms_enabled: false },
    referral_code: user.referral_code || `TNK-${String(session.uid).replaceAll('-', '').slice(0, 8).toUpperCase()}`,
  });
}

async function changeFavorite(request, session, env, remove = false) {
  const { destination_id: destinationId } = await request.json();
  if (!/^[0-9a-f-]{36}$/i.test(String(destinationId || ''))) throw new Error('Invalid destination');
  if (remove) {
    await supabase(env, `user_favorites?user_id=eq.${session.uid}&destination_id=eq.${destinationId}`, {
      method: 'DELETE', headers: { Prefer: 'return=minimal' },
    });
  } else {
    await supabase(env, 'user_favorites?on_conflict=user_id,destination_id', {
      method: 'POST',
      body: { user_id: session.uid, destination_id: destinationId },
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    });
  }
  return json({ success: true });
}

async function suggestTrip(request, session, env) {
  const body = await request.json();
  const origin = String(body.origin || '').trim().slice(0, 120);
  const destination = String(body.destination || '').trim().slice(0, 120);
  const message = String(body.message || '').trim().slice(0, 1000);
  if (origin.length < 2 || destination.length < 2) throw new Error('Origin and destination are required');
  const rows = await supabase(env, 'trip_suggestions?select=id,origin,destination,message,status,created_at', {
    method: 'POST',
    body: { user_id: session.uid, origin, destination, message: message || null },
    headers: { Prefer: 'return=representation' },
  });
  return json({ suggestion: rows?.[0] }, 201);
}

async function addFriend(request, session, env) {
  const body = await request.json();
  const phone = String(body.phone || '').trim().slice(0, 32);
  if (phone.length < 7) throw new Error('Enter a valid phone number');
  const matches = await supabase(env, `users?select=id,name,phone_number,telegram_username,telegram_photo_url,profile_photo_url&phone_number=eq.${encodeURIComponent(phone)}&limit=1`);
  const friend = matches?.[0];
  if (!friend) return json({ error: 'No Tankua account was found with that phone number' }, 404);
  if (friend.id === session.uid) throw new Error('You cannot add yourself as a friend');
  const existing = await supabase(env, `close_friends?select=id,friend_user_id,created_at&user_id=eq.${session.uid}&friend_user_id=eq.${friend.id}&limit=1`);
  if (existing?.[0]) return json({ friend: { ...existing[0], name: friend.name, phone: friend.phone_number, photo_url: friend.profile_photo_url || friend.telegram_photo_url || '' } });
  const rows = await supabase(env, 'close_friends?select=id,friend_user_id,created_at', {
    method: 'POST',
    body: { user_id: session.uid, friend_user_id: friend.id },
    headers: { Prefer: 'return=representation' },
  });
  return json({ friend: { ...rows?.[0], name: friend.name, phone: friend.phone_number, photo_url: friend.profile_photo_url || friend.telegram_photo_url || '' } }, 201);
}

async function updateNotificationPreferences(request, session, env) {
  const body = await request.json();
  const preferences = {
    user_id: session.uid,
    push_enabled: Boolean(body.push_enabled),
    sms_enabled: Boolean(body.sms_enabled),
    updated_at: new Date().toISOString(),
  };
  const rows = await supabase(env, 'user_notification_preferences?on_conflict=user_id&select=push_enabled,sms_enabled', {
    method: 'POST', body: preferences, headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
  });
  return json({ preferences: rows?.[0] || preferences });
}

async function deleteProfile(session, env) {
  await supabase(env, `users?id=eq.${session.uid}`, {
    method: 'DELETE',
    headers: { Prefer: 'return=minimal' },
  });
  return json({ success: true });
}

// ---------------------------------------------------------------------------
// Travel passport. The document comes from get_passport_for_user(), the same
// database function the mobile app reads, so both show identical passports.
// ---------------------------------------------------------------------------
const PASSPORT_PRINT_TTL_SECONDS = 10 * 60;

async function readPassport(env, userId) {
  return supabase(env, 'rpc/get_passport_for_user', { method: 'POST', body: { p_user_id: userId } });
}

async function getPassport(session, env) {
  return json({ passport: await readPassport(env, session.uid) });
}

// The printable yearbook opens in the phone's browser, where printing and
// "Save as PDF" work, so it cannot rely on the Mini App's cookie. It gets a
// signed, ten-minute link that can only read this traveller's passport.
async function createPassportPrintLink(request, session, env) {
  const { year } = (await request.json().catch(() => null)) || {};
  if (!Number.isInteger(year) || year < 2020 || year > 2100) return json({ error: 'Choose a valid year' }, 400);
  const token = await signSession({
    uid: session.uid, year, purpose: 'passport-print', exp: Math.floor(Date.now() / 1000) + PASSPORT_PRINT_TTL_SECONDS,
  }, env.SESSION_SECRET);
  const origin = env.APP_ORIGIN || new URL(request.url).origin;
  return json({ url: `${origin}/passport-print?token=${encodeURIComponent(token)}` });
}

async function readPassportPrintToken(token, env) {
  const [encoded, signature] = String(token || '').split('.');
  if (!encoded || !signature) return null;
  const expected = base64url(await hmac(env.SESSION_SECRET, encoded));
  if (!constantTimeEqual(expected, signature)) return null;
  let payload;
  try {
    payload = JSON.parse(new TextDecoder().decode(decodeBase64url(encoded)));
  } catch {
    return null;
  }
  if (payload?.purpose !== 'passport-print' || !payload.uid || !Number.isInteger(payload.year)) return null;
  if (!(payload.exp >= Math.floor(Date.now() / 1000))) return null;
  return payload;
}

async function getPassportPrintData(url, env) {
  const token = await readPassportPrintToken(url.searchParams.get('token'), env);
  if (!token) return json({ error: 'This passport link has expired. Open it again from Tankua.' }, 401);
  return json({ passport: await readPassport(env, token.uid), year: token.year });
}

function assertSameOrigin(request, env) {
  const origin = request.headers.get('origin');
  if (origin && env.APP_ORIGIN && origin !== env.APP_ORIGIN) {
    const error = new Error('Invalid request origin');
    error.status = 403;
    throw error;
  }
}

async function handleApi(request, env, requestId) {
  requireEnvironment(env);
  const url = new URL(request.url);
  if (request.method === 'POST') assertSameOrigin(request, env);
  if (url.pathname === '/api/auth/telegram' && request.method === 'POST') return authenticate(request, env);
  if (url.pathname === '/api/catalog' && request.method === 'GET') return getCatalog(env, await readSession(request, env));
  const providerLogoMatch = url.pathname.match(/^\/api\/providers\/([0-9a-f-]+)\/logo$/i);
  if (providerLogoMatch && request.method === 'GET') return getProviderLogo(providerLogoMatch[1], env);
  if (url.pathname === '/api/webhooks/chapa' && ['GET', 'POST'].includes(request.method)) {
    const payload = request.method === 'POST' ? await request.json() : Object.fromEntries(url.searchParams);
    const txRef = payload.tx_ref || payload.trx_ref || payload.reference;
    if (!txRef) return json({ error: 'Missing transaction reference' }, 400);
    await verifyPayment(txRef, env);
    return json({ received: true });
  }
  if (url.pathname === '/api/passport/print-data' && request.method === 'GET') return getPassportPrintData(url, env);
  const session = await readSession(request, env);
  if (!session) return json({ error: 'Authentication required' }, 401);
  if (url.pathname === '/api/passport' && request.method === 'GET') return getPassport(session, env);
  if (url.pathname === '/api/passport/print-link' && request.method === 'POST') return createPassportPrintLink(request, session, env);
  if (url.pathname === '/api/booking-funnel' && request.method === 'POST') {
    if (env.BOOKING_ANALYTICS_ENABLED !== '1') return json({ recorded: false });
    const { event } = (await request.json().catch(() => null)) || {};
    if (event !== 'departure_opened' && event !== 'review_reached') return json({ error: 'Invalid booking event' }, 400);
    console.info(JSON.stringify({ metric: 'telegram_booking_funnel', event }));
    return json({ recorded: true });
  }
  if (url.pathname === '/api/session' && request.method === 'GET') {
    const users = await supabase(env, `users?select=id,name,email,phone_number,emergency_contact,location,telegram_username,telegram_photo_url,profile_photo_url,referral_code&id=eq.${session.uid}&limit=1`);
    return json({ user: safeUser(users?.[0] || {}) });
  }
  if (url.pathname === '/api/bookings' && request.method === 'GET') return getBookings(session, env);
  if (url.pathname === '/api/bookings' && request.method === 'POST') return createBooking(request, session, env);
  const tripInterestMatch = url.pathname.match(/^\/api\/trips\/([^/]+)\/interest$/);
  if (tripInterestMatch && request.method === 'POST') return expressTripInterest(request, tripInterestMatch[1], session, env);
  if (url.pathname === '/api/payments/chapa' && request.method === 'POST') return initializePayment(request, session, env);
  if (url.pathname === '/api/payments/status' && request.method === 'GET') return verifyPayment(url.searchParams.get('tx_ref') || '', env, session.uid);
  const changeMatch = url.pathname.match(/^\/api\/bookings\/([0-9a-f-]{36})\/change$/i);
  if (changeMatch && BOOKING_UUID_PATTERN.test(changeMatch[1]) && request.method === 'POST') {
    return changeBooking(request, changeMatch[1], session, env);
  }
  const changePaymentMatch = url.pathname.match(/^\/api\/bookings\/([0-9a-f-]{36})\/change-payment$/i);
  if (changePaymentMatch && BOOKING_UUID_PATTERN.test(changePaymentMatch[1]) && request.method === 'POST') {
    return startChangePayment(request, changePaymentMatch[1], session, env);
  }
  const cancellationMatch = url.pathname.match(/^\/api\/bookings\/([0-9a-f-]{36})\/cancellation$/i);
  if (cancellationMatch && BOOKING_UUID_PATTERN.test(cancellationMatch[1]) && request.method === 'GET') {
    const quote = await supabase(env, 'rpc/booking_cancellation_terms', {
      method: 'POST',
      body: { p_booking_id: cancellationMatch[1], p_user_id: session.uid },
    });
    return json({ quote });
  }
  const cancelMatch = url.pathname.match(/^\/api\/bookings\/([0-9a-f-]{36})\/cancel$/i);
  if (cancelMatch && BOOKING_UUID_PATTERN.test(cancelMatch[1]) && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const reason = typeof body?.reason === 'string' ? body.reason.trim().slice(0, 300) : '';
    const cancelled = await supabase(env, 'rpc/cancel_paid_booking_for_user', {
      method: 'POST',
      body: { p_booking_id: cancelMatch[1], p_user_id: session.uid, p_reason: reason || null },
    });
    return json({ cancelled });
  }
  const releaseMatch = url.pathname.match(/^\/api\/bookings\/([0-9a-f-]{36})\/release$/i);
  if (releaseMatch && BOOKING_UUID_PATTERN.test(releaseMatch[1]) && request.method === 'POST') {
    const released = await supabase(env, 'rpc/release_unpaid_booking_for_user', {
      method: 'POST',
      body: { p_booking_id: releaseMatch[1], p_user_id: session.uid },
    });
    return json({ released });
  }
  const reviewMatch = url.pathname.match(/^\/api\/bookings\/([0-9a-f-]{36})\/review$/i);
  if (reviewMatch && BOOKING_UUID_PATTERN.test(reviewMatch[1]) && request.method === 'POST') {
    return reviewCompletedBooking(request, session, env, reviewMatch[1]);
  }
  if (url.pathname === '/api/profile' && request.method === 'PUT') return updateProfile(request, session, env);
  if (url.pathname === '/api/profile' && request.method === 'DELETE') return deleteProfile(session, env);
  if (url.pathname === '/api/profile/photo' && request.method === 'POST') return updateProfilePhoto(request, session, env);
  if (url.pathname === '/api/profile/overview' && request.method === 'GET') return getProfileOverview(session, env);
  if (url.pathname === '/api/favorites' && request.method === 'POST') return changeFavorite(request, session, env);
  if (url.pathname === '/api/favorites' && request.method === 'DELETE') return changeFavorite(request, session, env, true);
  if (url.pathname === '/api/suggestions' && request.method === 'POST') return suggestTrip(request, session, env);
  if (url.pathname === '/api/friends' && request.method === 'POST') return addFriend(request, session, env);
  const friendMatch = url.pathname.match(/^\/api\/friends\/([0-9a-f-]{36})$/i);
  if (friendMatch && request.method === 'DELETE') {
    await supabase(env, `close_friends?id=eq.${friendMatch[1]}&user_id=eq.${session.uid}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
    return json({ success: true });
  }
  if (url.pathname === '/api/notification-preferences' && request.method === 'PUT') return updateNotificationPreferences(request, session, env);
  const notificationMatch = url.pathname.match(/^\/api\/notifications\/([0-9a-f-]{36})\/read$/i);
  if (notificationMatch && request.method === 'POST') {
    await supabase(env, `notifications?id=eq.${notificationMatch[1]}&recipient_type=eq.user&recipient_id=eq.${session.uid}`, {
      method: 'PATCH', body: { is_read: true, read_at: new Date().toISOString() }, headers: { Prefer: 'return=minimal' },
    });
    return json({ success: true });
  }
  if (url.pathname === '/api/logout' && request.method === 'POST') {
    return json({ success: true }, 200, { 'set-cookie': `${SESSION_COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0` });
  }
  return json({ error: 'API route not found', request_id: requestId }, 404);
}

function decode(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

function serveAsset(request) {
  const url = new URL(request.url);
  let pathname = decodeURIComponent(url.pathname);
  if (pathname === '/') pathname = '/index.html';
  if (pathname.endsWith('/')) pathname += 'index.html';
  const asset = files.get(pathname) || (!pathname.includes('.') && files.get('/index.html'));
  if (!asset) return new Response('Not found', { status: 404 });
  return new Response(request.method === 'HEAD' ? null : decode(asset[0]), {
    status: 200,
    headers: {
      'content-type': asset[1],
      'cache-control': pathname.endsWith('.html') ? 'no-cache' : 'public, max-age=31536000, immutable',
      'x-content-type-options': 'nosniff',
      'content-security-policy': "default-src 'self'; script-src 'self' https://telegram.org; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com; font-src https://fonts.gstatic.com https://cdnjs.cloudflare.com; img-src 'self' https: data:; connect-src 'self' https://api.chapa.co https://www.tankua.co; frame-ancestors https://web.telegram.org https://*.telegram.org;",
      'permissions-policy': 'camera=(), microphone=(), geolocation=()',
    },
  });
}

export default {
  async fetch(request, env) {
    const requestId = crypto.randomUUID();
    try {
      const url = new URL(request.url);
      if (url.pathname.startsWith('/api/')) return await handleApi(request, env, requestId);
      return serveAsset(request);
    } catch (error) {
      console.error(JSON.stringify({ request_id: requestId, message: error.message, stack: error.stack }));
      const status = Number(error.status) || (error.message?.startsWith('Server configuration') ? 503 : 400);
      return json({ error: status >= 500 ? 'Service temporarily unavailable' : error.message, request_id: requestId }, status);
    }
  },
};
