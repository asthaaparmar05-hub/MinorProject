const { z } = require('zod');

const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address')).pipe(z.string().max(254));
// bcrypt only uses the first 72 bytes of a password, so longer ones are rejected.
const password = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .refine((v) => Buffer.byteLength(v, 'utf8') <= 72, 'Password must be at most 72 bytes');

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80, 'Name is too long'),
  email,
  password: password.refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), 'Password must contain a letter and a number'),
});

const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required').max(200),
});

// Password accounts send `password`; Google-only accounts send `confirm: "DELETE"`.
// Which one is required depends on the account, so the service checks it.
const deleteAccountSchema = z.object({
  password: z.string().min(1, 'Password is required').max(200).optional(),
  confirm: z.string().max(20).optional(),
});

module.exports = { registerSchema, loginSchema, deleteAccountSchema };
