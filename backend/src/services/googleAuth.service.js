// "Sign in with Google" using the OAuth 2.0 authorization-code flow with PKCE (OpenID Connect).
//
// Flow:
//   1. GET /api/auth/google            -> random state, nonce and PKCE verifier are signed into a
//                                         short-lived HTTP-only cookie; browser goes to Google.
//   2. GET /api/auth/google/callback   -> state must match the cookie; the code is exchanged for an
//                                         ID token directly with Google (client secret + verifier);
//                                         the ID token's claims are checked; the user is found,
//                                         linked or created; the normal session cookie is set.
//
// The ID token comes straight from Google's token endpoint over TLS, authenticated with our client
// secret, so per OpenID Connect Core 3.1.3.7 TLS stands in for checking its signature. Its claims
// (issuer, audience, expiry, nonce, verified email) are still checked.
const crypto = require('node:crypto');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const google = require('../config/google');
const prisma = require('../config/database');

const AUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';
const ISSUERS = new Set(['https://accounts.google.com', 'accounts.google.com']);
const FLOW_AUDIENCE = 'ncs-google-oauth';
const FLOW_TTL_SECONDS = 10 * 60;

/** A failure the callback turns into /login?error=<code>. */
class GoogleAuthError extends Error {
  constructor(code, detail) {
    super(detail || code);
    this.code = code;
  }
}

const randomToken = (bytes = 32) => crypto.randomBytes(bytes).toString('base64url');
const sha256 = (value) => crypto.createHash('sha256').update(value).digest('base64url');

/** Only internal dashboard paths are allowed as a post-login destination, never an external URL. */
function safeNext(value) {
  return typeof value === 'string' && /^\/dashboard(\/[\w\-/]*)?$/.test(value) ? value : null;
}

/** Starts the flow: returns Google's consent URL and the signed value for the flow cookie. */
function startFlow({ next } = {}) {
  if (!google.enabled) throw new GoogleAuthError('google_unavailable');
  const state = randomToken();
  const nonce = randomToken();
  const verifier = randomToken(48);

  const url = new URL(AUTH_ENDPOINT);
  url.search = new URLSearchParams({
    client_id: google.clientId,
    redirect_uri: google.redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    nonce,
    code_challenge: sha256(verifier),
    code_challenge_method: 'S256',
    prompt: 'select_account',
  }).toString();

  const flowToken = jwt.sign({ state, nonce, verifier, next: safeNext(next) }, env.JWT_SECRET, {
    algorithm: 'HS256',
    audience: FLOW_AUDIENCE,
    expiresIn: FLOW_TTL_SECONDS,
  });
  return { url: url.toString(), flowToken, maxAgeMs: FLOW_TTL_SECONDS * 1000 };
}

function readFlow(flowToken) {
  if (!flowToken) throw new GoogleAuthError('google_state', 'missing flow cookie');
  try {
    return jwt.verify(flowToken, env.JWT_SECRET, { algorithms: ['HS256'], audience: FLOW_AUDIENCE });
  } catch {
    throw new GoogleAuthError('google_state', 'invalid or expired flow cookie');
  }
}

function safeEqual(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

function describeNetworkError(err) {
  const parts = [];
  for (let e = err; e && parts.length < 4; e = e.cause) {
    parts.push([e.code, e.message].filter(Boolean).join(' '));
  }
  return parts.join(' <- ');
}

async function exchangeCode(code, verifier) {
  let res;
  try {
    res = await fetch(TOKEN_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body: new URLSearchParams({
        code,
        client_id: google.clientId,
        client_secret: google.clientSecret,
        redirect_uri: google.redirectUri,
        grant_type: 'authorization_code',
        code_verifier: verifier,
      }),
      signal: AbortSignal.timeout(10_000),
    });
  } catch (err) {
    // Node's fetch only says "fetch failed"; the real reason (DNS, TLS, refused...) is in err.cause.
    throw new GoogleAuthError('google_failed', `token request failed: ${describeNetworkError(err)}`);
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.id_token) {
    // Google's error codes (e.g. invalid_grant, redirect_uri_mismatch) are safe to log; tokens are not.
    throw new GoogleAuthError('google_failed', `token exchange ${res.status}: ${body.error || 'no id_token'}`);
  }
  return body.id_token;
}

function checkClaims(idToken, nonce) {
  const claims = jwt.decode(idToken);
  const now = Math.floor(Date.now() / 1000);
  if (!claims || typeof claims !== 'object') throw new GoogleAuthError('google_failed', 'unreadable id_token');
  if (!ISSUERS.has(claims.iss)) throw new GoogleAuthError('google_failed', 'wrong issuer');
  const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!aud.includes(google.clientId)) throw new GoogleAuthError('google_failed', 'wrong audience');
  if (typeof claims.exp !== 'number' || claims.exp < now - 60) throw new GoogleAuthError('google_failed', 'expired id_token');
  if (!claims.nonce || !safeEqual(claims.nonce, nonce)) throw new GoogleAuthError('google_state', 'nonce mismatch');
  if (!claims.sub) throw new GoogleAuthError('google_failed', 'no subject');
  if (!claims.email || claims.email_verified !== true) throw new GoogleAuthError('google_email');
  return claims;
}

function displayName(claims) {
  const name = (claims.name || [claims.given_name, claims.family_name].filter(Boolean).join(' ')).trim();
  const fallback = claims.email.split('@')[0];
  return (name.length >= 2 ? name : fallback).slice(0, 80);
}

/**
 * Finds the user for a Google identity: by Google id, else by verified email (linking the
 * Google account to an existing email/password account), else creates a new account.
 */
async function findOrCreateUser(claims) {
  const email = claims.email.trim().toLowerCase();
  const avatarUrl = typeof claims.picture === 'string' ? claims.picture.slice(0, 1000) : null;

  const byGoogle = await prisma.user.findUnique({ where: { googleId: claims.sub } });
  if (byGoogle) {
    if (byGoogle.avatarUrl !== avatarUrl) await prisma.user.update({ where: { id: byGoogle.id }, data: { avatarUrl } });
    return { user: byGoogle, isNew: false };
  }

  const byEmail = await prisma.user.findUnique({ where: { email } });
  if (byEmail) {
    if (byEmail.googleId) throw new GoogleAuthError('google_conflict', 'email linked to another Google account');
    const user = await prisma.user.update({
      where: { id: byEmail.id },
      data: { googleId: claims.sub, avatarUrl: byEmail.avatarUrl || avatarUrl },
    });
    return { user, isNew: false };
  }

  const user = await prisma.user.create({
    data: { name: displayName(claims), email, googleId: claims.sub, avatarUrl, passwordHash: null },
  });
  return { user, isNew: true };
}

/** Completes the flow. Returns the user and where to send the browser next. */
async function finishFlow({ code, state, error, flowToken }) {
  if (error) throw new GoogleAuthError(error === 'access_denied' ? 'google_denied' : 'google_failed', `google returned ${error}`);
  const flow = readFlow(flowToken);
  if (!state || !safeEqual(state, flow.state)) throw new GoogleAuthError('google_state', 'state mismatch');
  if (!code) throw new GoogleAuthError('google_failed', 'no code');

  const idToken = await exchangeCode(code, flow.verifier);
  const claims = checkClaims(idToken, flow.nonce);
  const { user, isNew } = await findOrCreateUser(claims);
  return { user, next: flow.next || (isNew ? '/dashboard/profile' : '/dashboard') };
}

module.exports = { startFlow, finishFlow, GoogleAuthError, safeNext };
