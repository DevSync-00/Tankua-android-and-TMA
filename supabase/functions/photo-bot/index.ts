import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import {
  SOURCES, commonsSearchUrl, decodeAction, documentProblem, encodeAction, formatProgress,
  jpegSize, parseCommand, placeButtons, sizeProblem, sourceByCode,
} from './logic.js';

// Telegram bot for the photo team. An intern presses Start, picks one of ten places,
// sends one photo, says where it came from, and gets ten more. The owner approves each
// photo into the app. Webhook only: deploy with --no-verify-jwt, then call setWebhook
// with secret_token = PHOTO_BOT_WEBHOOK_SECRET.

const TOKEN = Deno.env.get('PHOTO_BOT_TOKEN') ?? '';
const WEBHOOK_SECRET = Deno.env.get('PHOTO_BOT_WEBHOOK_SECRET') ?? '';
const ADMINS = (Deno.env.get('PHOTO_BOT_ADMIN_IDS') ?? '').split(',').map((s) => Number(s.trim())).filter(Boolean);
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false },
});

const PRIVATE_BUCKET = 'photo-submissions';
const PUBLIC_BUCKET = 'destinations';
const LIST_SIZE = 10;

const esc = (s: unknown) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function tg(method: string, body: Record<string, unknown>) {
  const response = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) console.error('telegram', method, result?.description);
  return result;
}

const say = (chat: number, text: string, extra: Record<string, unknown> = {}) =>
  tg('sendMessage', { chat_id: chat, text, parse_mode: 'HTML', disable_web_page_preview: true, ...extra });

const sameSecret = (a: string, b: string) => {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

const isAdmin = (id: number) => ADMINS.includes(id);
const placeLine = (d: any) => [d?.name, d?.city && d.city !== d?.name ? d.city : null].filter(Boolean).join(', ');

// ---- state -----------------------------------------------------------------

async function getState(id: number): Promise<Record<string, any>> {
  const { data } = await db.from('photo_chat_state').select('state').eq('telegram_id', id).maybeSingle();
  return data?.state ?? {};
}
const setState = (id: number, state: Record<string, unknown>) =>
  db.from('photo_chat_state').upsert({ telegram_id: id, state, updated_at: new Date().toISOString() });

// An intern works on one place at a time.
async function workingClaim(internId: number) {
  const { data } = await db.from('photo_claims')
    .select('id, status, admin_note, destination_id, destinations(name, city, region)')
    .eq('intern_id', internId).in('status', ['claimed', 'redo']).order('claimed_at').limit(1);
  return data?.[0] ?? null;
}

// ---- what the intern sees --------------------------------------------------

async function showList(id: number, chat: number, intro = 'Choose a place to find a photo for:') {
  await setState(id, {});
  const { data, error } = await db.rpc('photo_pick_list', { p_limit: LIST_SIZE });
  if (error) throw error;
  if (!data?.length) return say(chat, `${intro}\n\nNo places are left to claim right now. Thank you!`);
  return say(chat, intro, { reply_markup: { inline_keyboard: placeButtons(data) } });
}

function showTask(chat: number, claim: any) {
  const d = claim.destinations;
  const fix = claim.status === 'redo' && claim.admin_note ? `\n<b>To fix:</b> ${esc(claim.admin_note)}\n` : '';
  return say(chat, [
    `<b>${esc(d?.name)}</b>`,
    esc([d?.city, d?.region].filter(Boolean).join(', ')),
    fix,
    'Find a clear photo of this place and improve it with Gemini or ChatGPT. Check that nothing about the place changed.',
    'Then send it here as a <b>file</b>: tap the paperclip, choose File, pick the JPG. One photo, at least 1600 px wide, under 2 MB.',
    `Start here: <a href="${esc(commonsSearchUrl(d?.name ?? ''))}">Wikimedia Commons search</a>`,
  ].join('\n'), {
    reply_markup: { inline_keyboard: [
      [{ text: "Can't find a photo", callback_data: encodeAction('cant', claim.id) }],
      [{ text: 'Choose a different place', callback_data: encodeAction('swap', claim.id) }],
    ] },
  });
}

async function showHome(id: number, chat: number) {
  const claim = await workingClaim(id);
  return claim ? showTask(chat, claim) : showList(id, chat);
}

async function start(from: any, chat: number) {
  const name = [from.first_name, from.last_name].filter(Boolean).join(' ') || from.username || String(from.id);
  if (isAdmin(from.id)) return say(chat, 'You are an admin. Interns send /start to ask for access, and you will get Allow and Block buttons.\n\n/progress shows where things stand.');
  const { data: existing } = await db.from('photo_interns').select('status').eq('telegram_id', from.id).maybeSingle();
  if (existing?.status === 'active') return showHome(from.id, chat);
  if (existing?.status === 'blocked') return say(chat, 'This account does not have access.');
  if (!existing) {
    await db.from('photo_interns').insert({ telegram_id: from.id, display_name: name });
    for (const admin of ADMINS) {
      await say(admin, `<b>${esc(name)}</b> wants to join the photo team.`, {
        reply_markup: { inline_keyboard: [[
          { text: 'Allow', callback_data: encodeAction('allow', String(from.id)) },
          { text: 'Block', callback_data: encodeAction('block', String(from.id)) },
        ]] },
      });
    }
  }
  return say(chat, 'Thanks. You can start as soon as the team lead allows you. You will get a message here.');
}

// ---- the photo -------------------------------------------------------------

async function receiveFile(id: number, chat: number, doc: any) {
  const claim = await workingClaim(id);
  if (!claim) return showList(id, chat, 'Choose a place first, then send its photo:');

  const problem = documentProblem(doc);
  if (problem === 'not-jpeg') return say(chat, 'Only JPG files, please.');
  if (problem === 'too-big') return say(chat, 'That file is over 2 MB. Export it again at JPG quality 85 and resend.');

  const file = await tg('getFile', { file_id: doc.file_id });
  if (!file?.result?.file_path) return say(chat, 'Telegram would not hand me that file. Try sending it again.');
  const bytes = new Uint8Array(await (await fetch(`https://api.telegram.org/file/bot${TOKEN}/${file.result.file_path}`)).arrayBuffer());
  if (bytes.length > 2 * 1024 * 1024) return say(chat, 'That file is over 2 MB. Export it again at JPG quality 85 and resend.');
  const size = jpegSize(bytes);
  const bad = sizeProblem(size);
  if (bad === 'unreadable') return say(chat, 'I could not read that as a JPG. Export it again and resend.');
  if (bad === 'too-small') return say(chat, `That one is ${size!.width} px wide. We need at least 1600 px. Find a larger original, or ask the AI tool for its largest size.`);

  const path = `${claim.id}/${doc.file_unique_id}.jpg`;
  const upload = await db.storage.from(PRIVATE_BUCKET).upload(path, bytes, { contentType: 'image/jpeg', upsert: true });
  if (upload.error) throw upload.error;
  const saved = await db.from('photo_files').upsert({
    claim_id: claim.id, telegram_file_id: doc.file_id, telegram_file_unique_id: doc.file_unique_id,
    storage_path: path, width: size!.width, height: size!.height, bytes: bytes.length,
  }, { onConflict: 'claim_id,telegram_file_unique_id' });
  if (saved.error) throw saved.error;

  // One photo per place: a new file replaces the old one, once the new one is safely stored.
  const { data: older } = await db.from('photo_files').select('id, storage_path')
    .eq('claim_id', claim.id).neq('telegram_file_unique_id', doc.file_unique_id);
  if (older?.length) {
    await db.storage.from(PRIVATE_BUCKET).remove(older.map((f: any) => f.storage_path));
    await db.from('photo_files').delete().in('id', older.map((f: any) => f.id));
  }
  await db.from('photo_claims').update({ last_activity_at: new Date().toISOString() }).eq('id', claim.id);

  await setState(id, { awaiting: 'source', claim: claim.id });
  return say(chat, `Got it for ${esc(placeLine(claim.destinations))} (${size!.width}×${size!.height}).${older?.length ? ' It replaces your earlier photo.' : ''}\n\nWhere did this photo come from?`, {
    reply_markup: { inline_keyboard: SOURCES.map((s) => [{ text: s.label, callback_data: encodeAction('src', s.code) }]) },
  });
}

// ---- submit and review -----------------------------------------------------

async function submit(id: number, chat: number, claimId: string, source: string, detail: string | null) {
  const { data: claim } = await db.from('photo_claims')
    .update({ status: 'submitted', source, source_detail: detail, submitted_at: new Date().toISOString() })
    .eq('id', claimId).eq('intern_id', id).in('status', ['claimed', 'redo'])
    .select('id, destinations(name, city), photo_interns(display_name)').maybeSingle();
  if (!claim) return showHome(id, chat);
  const { data: files } = await db.from('photo_files').select('telegram_file_id').eq('claim_id', claimId);
  const label = SOURCES.find((s) => s.code === source)?.label ?? source;
  for (const admin of ADMINS) {
    for (const f of files ?? []) await tg('sendDocument', { chat_id: admin, document: f.telegram_file_id });
    await say(admin, [
      `<b>${esc(placeLine((claim as any).destinations))}</b>`,
      `From ${esc((claim as any).photo_interns?.display_name)}`,
      `Source: ${esc(label)}${detail ? `\n${esc(detail)}` : ''}`,
    ].join('\n'), {
      reply_markup: { inline_keyboard: [[
        { text: 'Approve', callback_data: encodeAction('approve', claimId) },
        { text: 'Redo', callback_data: encodeAction('redo', claimId) },
      ]] },
    });
  }
  return showList(id, chat, 'Sent for review. Thank you! Here are ten more places:');
}

async function approve(adminChat: number, claimId: string) {
  const { data: claim } = await db.from('photo_claims')
    .select('id, status, intern_id, destination_id, destinations(name, city)').eq('id', claimId).maybeSingle();
  if (!claim || claim.status !== 'submitted') return say(adminChat, 'That place is no longer waiting for review.');
  const { data: files } = await db.from('photo_files').select('id, storage_path').eq('claim_id', claimId).order('created_at');
  const urls: string[] = [];
  for (const file of files ?? []) {
    const blob = await db.storage.from(PRIVATE_BUCKET).download(file.storage_path);
    if (blob.error) throw blob.error;
    const target = `${claim.destination_id}/${file.id}.jpg`;
    const put = await db.storage.from(PUBLIC_BUCKET).upload(target, blob.data, { contentType: 'image/jpeg', cacheControl: '31536000', upsert: true });
    if (put.error) throw put.error;
    urls.push(db.storage.from(PUBLIC_BUCKET).getPublicUrl(target).data.publicUrl);
  }
  if (!urls.length) return say(adminChat, 'That place has no photo left to publish.');
  const result = await db.rpc('approve_photo_claim', { p_claim: claimId, p_urls: urls });
  if (result.error) throw result.error;
  await db.storage.from(PRIVATE_BUCKET).remove((files ?? []).map((f: any) => f.storage_path));
  await say(claim.intern_id, `Approved: ${esc(placeLine((claim as any).destinations))} is live in the app. Thank you.`);
  return say(adminChat, `Published the photo for ${esc(placeLine((claim as any).destinations))}.`);
}

async function redoFinish(adminId: number, chat: number, claimId: string, note: string) {
  const { data: claim } = await db.from('photo_claims')
    .update({ status: 'redo', admin_note: note, last_activity_at: new Date().toISOString(), reviewed_at: new Date().toISOString() })
    .eq('id', claimId).eq('status', 'submitted').select('intern_id, destinations(name, city)').maybeSingle();
  await setState(adminId, {});
  if (!claim) return say(chat, 'That place is no longer waiting for review.');
  const { data: files } = await db.from('photo_files').select('storage_path').eq('claim_id', claimId);
  if (files?.length) await db.storage.from(PRIVATE_BUCKET).remove(files.map((f: any) => f.storage_path));
  await db.from('photo_files').delete().eq('claim_id', claimId);
  await say(claim.intern_id, `Needs another go: <b>${esc(placeLine((claim as any).destinations))}</b>\n${esc(note)}\n\nSend a new file when it is ready.`);
  return say(chat, 'Sent back to the intern.');
}

async function progress(chat: number) {
  const counts = await db.rpc('progress_counts');
  const since = new Date(Date.now() - 7 * 86400_000).toISOString();
  const { data: approved } = await db.from('photo_claims').select('photo_interns(display_name)').eq('status', 'approved').gte('reviewed_at', since);
  const tally = new Map<string, number>();
  for (const row of approved ?? []) {
    const name = (row as any).photo_interns?.display_name ?? 'Unknown';
    tally.set(name, (tally.get(name) ?? 0) + 1);
  }
  return say(chat, esc(formatProgress({
    rows: (counts.data ?? []).map((r: any) => ({ priority: r.priority, status: r.status, count: Number(r.count) })),
    week: [...tally].map(([name, n]) => ({ name, approved: n })).sort((a, b) => b.approved - a.approved),
  })));
}

// ---- routing ---------------------------------------------------------------

async function onMessage(message: any) {
  const from = message.from;
  const chat = message.chat.id;
  if (message.chat.type !== 'private') return;
  const command = parseCommand(message.text);
  if (command?.name === 'start') return start(from, chat);

  if (isAdmin(from.id)) {
    const state = await getState(from.id);
    if (command?.name === 'progress') return progress(chat);
    if (!command && message.text && state.awaiting === 'redo_reason') return redoFinish(from.id, chat, state.claim, message.text.trim());
    return say(chat, '/progress shows where things stand. Photos arrive here for review with Approve and Redo buttons.');
  }

  const { data: intern } = await db.from('photo_interns').select('status').eq('telegram_id', from.id).maybeSingle();
  if (!intern) return say(chat, 'Send /start to ask for access.');
  if (intern.status === 'blocked') return say(chat, 'This account does not have access.');
  if (intern.status === 'pending') return say(chat, 'Still waiting for the team lead to allow you.');

  if (message.photo) return say(chat, 'Send it as a file so it keeps full quality: tap the paperclip, choose File, then pick the JPG.');
  if (message.document) return receiveFile(from.id, chat, message.document);

  const state = await getState(from.id);
  if (!command && message.text && state.awaiting === 'detail') {
    return submit(from.id, chat, state.claim, state.source, message.text.trim());
  }
  return showHome(from.id, chat);
}

async function onCallback(query: any) {
  const from = query.from;
  const chat = query.message?.chat?.id ?? from.id;
  const action = decodeAction(query.data);
  await tg('answerCallbackQuery', { callback_query_id: query.id });
  if (!action) return;

  if (['allow', 'block', 'approve', 'redo'].includes(action.action)) {
    if (!isAdmin(from.id)) return;
    if (action.action === 'allow' || action.action === 'block') {
      const status = action.action === 'allow' ? 'active' : 'blocked';
      await db.from('photo_interns').update({ status }).eq('telegram_id', Number(action.value));
      if (status === 'active') {
        await say(Number(action.value), 'You are in. Choose a place below, find a photo of it, and send it as a file.');
        await showList(Number(action.value), Number(action.value));
      }
      return say(chat, status === 'active' ? 'Allowed.' : 'Blocked.');
    }
    if (action.action === 'approve') return approve(chat, action.value);
    await setState(from.id, { awaiting: 'redo_reason', claim: action.value });
    return say(chat, 'What should the intern fix? Send one line.');
  }

  // Everything below is for interns.
  if (isAdmin(from.id)) return;
  const { data: intern } = await db.from('photo_interns').select('status').eq('telegram_id', from.id).maybeSingle();
  if (intern?.status !== 'active') return;

  if (action.action === 'pick') {
    const { data, error } = await db.rpc('claim_place', { p_intern: from.id, p_destination: action.value });
    if (error) {
      if (/already_working/.test(error.message)) return showHome(from.id, chat);
      throw error;
    }
    const place = data?.[0];
    if (!place) return showList(from.id, chat, 'Someone just took that one. Choose another:');
    await setState(from.id, {});
    return showTask(chat, {
      id: place.claim_id, status: 'claimed',
      destinations: { name: place.name, city: place.city, region: place.region },
    });
  }

  if (action.action === 'more') return showHome(from.id, chat);

  if (action.action === 'swap') {
    await db.from('photo_claims').update({ status: 'released' })
      .eq('id', action.value).eq('intern_id', from.id).in('status', ['claimed', 'redo']);
    return showList(from.id, chat);
  }

  if (action.action === 'cant') {
    const { data: claim } = await db.from('photo_claims')
      .update({ status: 'no_photo', admin_note: 'No usable photo found', last_activity_at: new Date().toISOString() })
      .eq('id', action.value).eq('intern_id', from.id).in('status', ['claimed', 'redo'])
      .select('destinations(name, city), photo_interns(display_name)').maybeSingle();
    if (claim) {
      for (const admin of ADMINS) {
        await say(admin, `No usable photo for <b>${esc(placeLine((claim as any).destinations))}</b>, reported by ${esc((claim as any).photo_interns?.display_name)}.`);
      }
    }
    return showList(from.id, chat, 'Noted, that place is closed. Here are ten more:');
  }

  if (action.action === 'src') {
    const state = await getState(from.id);
    const source = sourceByCode(action.value);
    if (!source || state.awaiting !== 'source' || !state.claim) return;
    if (!source.detailPrompt) return submit(from.id, chat, state.claim, source.code, null);
    await setState(from.id, { ...state, awaiting: 'detail', source: source.code });
    return say(chat, source.detailPrompt);
  }
}

Deno.serve(async (request) => {
  if (!sameSecret(request.headers.get('x-telegram-bot-api-secret-token') ?? '', WEBHOOK_SECRET)) {
    return new Response('unauthorized', { status: 401 });
  }
  try {
    const update = await request.json();
    if (update.message) await onMessage(update.message);
    else if (update.callback_query) await onCallback(update.callback_query);
  } catch (error) {
    // Answer 200 anyway: a non-200 makes Telegram resend the same update.
    console.error('photo-bot', error instanceof Error ? error.message : error);
  }
  return new Response('ok');
});
