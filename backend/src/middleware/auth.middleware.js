// Authentication: a signed JWT stored in an HTTP-only cookie.
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const prisma = require('../config/database');
const { unauthorized } = require('../utils/apiResponse');

const COOKIE_NAME = 'ncs_token';

function cookieOptions() {
  return {
    httpOnly: true, // not readable from browser JavaScript
    secure: env.isProduction, // HTTPS only in production
    // The browser only ever talks to the Next.js origin (API calls are proxied through it),
    // so the cookie is first-party and 'lax' is enough. This also blocks cross-site POSTs (CSRF).
    sameSite: 'lax',
    path: '/',
    maxAge: env.JWT_EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000,
  };
}

function setAuthCookie(res, userId) {
  const token = jwt.sign({ sub: userId }, env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: `${env.JWT_EXPIRES_IN_DAYS}d`,
  });
  res.cookie(COOKIE_NAME, token, cookieOptions());
}

function clearAuthCookie(res) {
  const { maxAge, ...options } = cookieOptions();
  res.clearCookie(COOKIE_NAME, options);
}

async function requireAuth(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) throw unauthorized();

  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    clearAuthCookie(res);
    throw unauthorized('Your session has expired. Please log in again.');
  }

  const row = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, name: true, email: true, avatarUrl: true, createdAt: true, passwordHash: true, googleId: true },
  });
  if (!row) {
    clearAuthCookie(res);
    throw unauthorized('Your session is no longer valid. Please log in again.');
  }

  // Never expose the hash or the Google id; only which sign-in methods the account has.
  const { passwordHash, googleId, ...user } = row;
  req.user = { ...user, hasPassword: Boolean(passwordHash), hasGoogle: Boolean(googleId) };
  next();
}

module.exports = { requireAuth, setAuthCookie, clearAuthCookie, COOKIE_NAME };
