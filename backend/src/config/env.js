// Validates environment variables once at startup. The server refuses to start
// with a missing or weak configuration instead of failing later at runtime.
require('dotenv').config({ quiet: true });
const { z } = require('zod');

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters long'),
  JWT_EXPIRES_IN_DAYS: z.coerce.number().int().min(1).max(30).default(7),
  // One origin, or several separated by commas.
  FRONTEND_URL: z.string().default('http://localhost:3000'),
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(0),
  MAX_UPLOAD_MB: z.coerce.number().positive().max(20).default(5),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:');
  for (const issue of parsed.error.issues) console.error(` - ${issue.path.join('.')}: ${issue.message}`);
  console.error('Copy backend/.env.example to backend/.env and fill it in.');
  process.exit(1);
}

const env = parsed.data;
env.isProduction = env.NODE_ENV === 'production';
env.allowedOrigins = env.FRONTEND_URL.split(',').map((o) => o.trim().replace(/\/$/, '')).filter(Boolean);

module.exports = env;
