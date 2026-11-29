import * as Crypto from 'expo-crypto';

// Telegram Login (OpenID Connect) authorization-code flow with PKCE, run inside
// an in-app WebView. Telegram archived the old iframe widget and its
// /setdomain check; the new flow only accepts URLs listed under
// @BotFather mini app -> your bot -> Login Widget -> Redirect URIs.
// REDIRECT_URI must be on that list exactly. The WebView intercepts the
// redirect before it loads, so no page needs to exist at that path.

const OIDC_AUTHORIZE_URL = 'https://oauth.telegram.org/auth';

// The WebView flow uses its own bot (client ID 8974307872), whose Login Widget
// settings hold the redirect URI below. Native sign-in keeps using
// EXPO_PUBLIC_TELEGRAM_OIDC_CLIENT_ID. Accounts are keyed by Telegram user ID,
// so both bots resolve to the same Tankua account.
export const TELEGRAM_CLIENT_ID = String(process.env.EXPO_PUBLIC_TELEGRAM_WEB_CLIENT_ID || '8974307872');

export const TELEGRAM_WEB_REDIRECT_URI =
  process.env.EXPO_PUBLIC_TELEGRAM_WEB_REDIRECT_URI || 'https://www.tankua.co/auth/telegram/callback';

const SCOPES = ['openid', 'profile', 'phone'];

function base64UrlFromBytes(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return base64ToBase64Url(btoa(binary));
}

function base64ToBase64Url(base64) {
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function randomString(byteLength) {
  return base64UrlFromBytes(Crypto.getRandomBytes(byteLength));
}

export async function createTelegramAuthRequest() {
  const codeVerifier = randomString(48); // 64 chars, within RFC 7636's 43-128
  const state = randomString(24);
  const digest = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, codeVerifier, {
    encoding: Crypto.CryptoEncoding.BASE64,
  });
  const codeChallenge = base64ToBase64Url(digest);

  const params = [
    ['response_type', 'code'],
    ['client_id', TELEGRAM_CLIENT_ID],
    ['redirect_uri', TELEGRAM_WEB_REDIRECT_URI],
    ['scope', SCOPES.join(' ')],
    ['state', state],
    ['code_challenge', codeChallenge],
    ['code_challenge_method', 'S256'],
  ]
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');

  return {
    url: `${OIDC_AUTHORIZE_URL}?${params}`,
    state,
    codeVerifier,
    redirectUri: TELEGRAM_WEB_REDIRECT_URI,
  };
}

function readParams(url) {
  const result = {};
  const queryStart = url.indexOf('?');
  const hashStart = url.indexOf('#');
  const parts = [];
  if (queryStart !== -1) parts.push(url.slice(queryStart + 1, hashStart > queryStart ? hashStart : undefined));
  if (hashStart !== -1) parts.push(url.slice(hashStart + 1));
  parts.join('&').split('&').forEach((pair) => {
    if (!pair) return;
    const [key, ...rest] = pair.split('=');
    try {
      result[decodeURIComponent(key)] = decodeURIComponent(rest.join('=').replace(/\+/g, ' '));
    } catch {
      result[key] = rest.join('=');
    }
  });
  return result;
}

// Returns null when `url` is not the redirect URI. Otherwise returns
// { code } on success or { error } when Telegram reported a failure or the
// state does not match the request this WebView started.
export function parseTelegramRedirect(url, expectedState) {
  if (!url || !url.startsWith(TELEGRAM_WEB_REDIRECT_URI)) return null;
  const rest = url.slice(TELEGRAM_WEB_REDIRECT_URI.length);
  if (rest && !['?', '#', '/'].includes(rest[0])) return null;

  const params = readParams(url);
  if (params.error) {
    return { error: params.error_description || params.error };
  }
  if (!params.state || params.state !== expectedState) {
    return { error: 'Telegram sign-in could not be verified. Please try again.' };
  }
  if (!params.code) {
    return { error: 'Telegram did not return an authorization code.' };
  }
  return { code: params.code };
}
