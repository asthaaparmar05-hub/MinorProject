const bcrypt = require('bcryptjs');
const prisma = require('../config/database');
const { conflict, unauthorized } = require('../utils/apiResponse');

const BCRYPT_ROUNDS = 12;
const publicUser = { id: true, name: true, email: true, createdAt: true };

async function register({ name, email, password }) {
  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) {
    throw conflict('An account with this email already exists.', [{ field: 'email', message: 'Email is already registered' }]);
  }
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  return prisma.user.create({ data: { name, email, passwordHash }, select: publicUser });
}

async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  // Same message for unknown email and wrong password, so accounts cannot be enumerated.
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) throw unauthorized('Invalid email or password.');
  return { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt };
}

/** Deletes the account and, through cascades, all of the student's data. */
async function deleteAccount(userId, password) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw unauthorized('Password is incorrect.');
  }
  await prisma.user.delete({ where: { id: userId } });
}

module.exports = { register, login, deleteAccount };
