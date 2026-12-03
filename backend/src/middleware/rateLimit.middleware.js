// Rate limits for the endpoints most open to abuse.
//
// Why not limit by IP address: every browser request reaches this API through the
// Next.js proxy, so the client IP the API sees can be the proxy's IP for ALL students.
// An IP-based limit would then be shared by the whole class (e.g. on demo day).
// Instead:
//   - login/register are limited per email address (stops password guessing on one account)
//   - uploads are limited per logged-in student
// IP is only a fallback when there is no email/user to key on.
const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
const env = require('../config/env');

// Strict in production; relaxed locally so repeated test runs do not lock you out.
const scale = env.isProduction ? 1 : 20;

const limitHandler = (message) => (req, res) => {
  res.status(429).json({ success: false, message, errors: [] });
};

const byEmailOrIp = (req) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (email) return `email:${email}`;
  if (req.user?.id) return `user:${req.user.id}`;
  return `ip:${ipKeyGenerator(req.ip || '')}`;
};

const byUserOrIp = (req) => (req.user?.id ? `user:${req.user.id}` : `ip:${ipKeyGenerator(req.ip || '')}`);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10 * scale,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: byEmailOrIp,
  handler: limitHandler('Too many attempts for this account. Please wait 15 minutes and try again.'),
});

const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20 * scale,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: byUserOrIp,
  handler: limitHandler('Too many uploads. Please wait a few minutes and try again.'),
});

module.exports = { authLimiter, uploadLimiter };
