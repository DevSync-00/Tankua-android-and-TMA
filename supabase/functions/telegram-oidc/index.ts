import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { verifyTelegramOIDC } from './telegram-oidc-verifier.ts';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
};

const DEFAULT_WEB_REDIRECT_URIS = ['https://www.tankua.co/auth/telegram/callback'];

async function exchangeAuthorizationCode(params: {
  code: string;
  codeVerifier: string;
  redirectUri: string;
  clientId: string;
}): Promise<string> {
  const clientSecret = Deno.env.get('TELEGRAM_OIDC_CLIENT_SECRET');
  if (!clientSecret) {
    throw new Error('Telegram web sign-in is not configured on server (missing client secret)');
  }

  const allowedRedirects = (Deno.env.get('TELEGRAM_OIDC_REDIRECT_URIS') || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
  const redirects = allowedRedirects.length ? allowedRedirects : DEFAULT_WEB_REDIRECT_URIS;
  if (!redirects.includes(params.redirectUri)) {
    throw new Error('Unexpected Telegram redirect URI');
  }
  if (!params.codeVerifier) {
    throw new Error('Missing PKCE code verifier');
  }

  const response = await fetch('https://oauth.telegram.org/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${btoa(`${params.clientId}:${clientSecret}`)}`,
    },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code: params.code,
      redirect_uri: params.redirectUri,
      client_id: params.clientId,
      code_verifier: params.codeVerifier,
    }),
  });

  const text = await response.text();
  let payload: { id_token?: string; error?: string; error_description?: string } = {};
  try {
    payload = JSON.parse(text);
  } catch {
    // fall through with empty payload
  }

  if (!response.ok || !payload.id_token) {
    const reason = payload.error_description || payload.error || `HTTP ${response.status}`;
    throw new Error(`Telegram code exchange failed: ${reason}`);
  }
  return payload.id_token;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: cors });
  }

  try {
    const url = Deno.env.get('SUPABASE_URL')!;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const configuredClientId = Deno.env.get('TELEGRAM_OIDC_CLIENT_ID') || '8319181574';
    const configuredAppId = Deno.env.get('TELEGRAM_APP_ID') || '731553455';
    const allowedAudiences = [
      configuredClientId,
      configuredAppId,
      '8319181574',
      '8974307872',
      '731553455',
      '112396380',
    ].filter(Boolean);

    if (!url || !anonKey || !serviceKey) {
      throw new Error('Telegram OIDC service is not configured on server');
    }

    const body = await req.json();
    let idToken: string | undefined = body.idToken;
    let nonce: string | null = body.nonce || null;

    // In-app WebView sign-in sends an authorization code (PKCE) instead of an
    // id_token. Exchange it server-side, where the client secret lives.
    if (!idToken && body.code) {
      idToken = await exchangeAuthorizationCode({
        code: String(body.code),
        codeVerifier: String(body.codeVerifier || ''),
        redirectUri: String(body.redirectUri || ''),
        clientId: Deno.env.get('TELEGRAM_OIDC_WEB_CLIENT_ID') || '8974307872',
      });
      nonce = null;
    }

    if (!idToken) {
      throw new Error('Missing idToken in request payload');
    }

    // 1. Verify RS256 JWKS signature and OIDC token claims
    const claims = await verifyTelegramOIDC(idToken, nonce, allowedAudiences);
    const telegramId = claims.id || Number(claims.sub);
    if (!telegramId) {
      throw new Error('Could not extract valid Telegram user ID from token');
    }

    const email = `telegram-${telegramId}@auth.tankua.app`;
    const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
    const publicClient = createClient(url, anonKey, { auth: { persistSession: false } });

    // 2. Generate magiclink token via Admin service-role client
    // (Exchanged directly in memory below without sending an email to synthetic address)
    const { data: link, error: linkError } = await admin.auth.admin.generateLink({
      type: 'magiclink',
      email,
      options: {
        data: {
          telegram_id: String(telegramId),
          provider: 'telegram_oidc',
        },
      },
    });

    if (linkError || !link?.properties?.hashed_token) {
      throw linkError || new Error('Could not create Telegram OIDC session link');
    }

    // 3. Immediately exchange the token_hash for an active session object
    const { data: verified, error: verifyError } = await publicClient.auth.verifyOtp({
      token_hash: link.properties.hashed_token,
      type: 'magiclink',
    });

    if (verifyError || !verified.session?.user?.id) {
      throw verifyError || new Error('Could not verify Telegram OIDC session');
    }

    // 4. Link user profile in DB via service_role RPC function
    const name = claims.name || [claims.given_name, claims.family_name].filter(Boolean).join(' ') || claims.preferred_username || 'Telegram User';
    
    const { error: profileError } = await admin.rpc('link_telegram_oidc_user', {
      p_auth_user_id: verified.session.user.id,
      p_telegram_id: telegramId,
      p_name: name,
      p_username: claims.preferred_username || null,
      p_photo_url: claims.picture || null,
      p_phone_number: claims.phone_number || null,
      p_phone_number_verified: Boolean(claims.phone_number_verified),
      p_sub: claims.sub ? String(claims.sub) : null,
    });

    if (profileError) {
      console.error('[Telegram OIDC Edge Function] Profile RPC error:', profileError);
      throw profileError;
    }

    console.info(JSON.stringify({
      event: 'telegram_oidc_auth_success',
      telegram_id: telegramId,
      phone_verified: Boolean(claims.phone_number_verified),
    }));

    return new Response(
      JSON.stringify({ session: verified.session }),
      { headers: { ...cors, 'content-type': 'application/json' } },
    );
  } catch (error) {
    // Supabase RPC errors are plain objects with a message, not Error instances.
    const reason = error instanceof Error
      ? error.message
      : (typeof (error as { message?: unknown })?.message === 'string' ? (error as { message: string }).message : null);
    console.error(JSON.stringify({
      event: 'telegram_oidc_auth_failed',
      reason: reason || 'Unknown authentication failure',
    }));

    return new Response(
      JSON.stringify({ error: reason || 'Telegram authentication failed' }),
      {
        status: 400,
        headers: { ...cors, 'content-type': 'application/json' },
      },
    );
  }
});
