const bcrypt = require('bcryptjs');
const prisma = require('../config/database');
const { badRequest, conflict, unauthorized } = require('../utils/apiResponse');

const BCRYPT_ROUNDS = 12;
const publicUser = { id: true, name: true, email: true, avatarUrl: true, createdAt: true };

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
  if (user && !user.passwordHash) {
    // Registration already reveals whether an email is taken, so saying how to sign in leaks nothing new.
    throw unauthorized('This account signs in with Google. Use "Continue with Google".');
  }
  // Same message for unknown email and wrong password, so accounts cannot be enumerated.
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) throw unauthorized('Invalid email or password.');
  return { id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl, createdAt: user.createdAt };
}

/**
 * Deletes the account and, through cascades, all of the student's data.
 * Accounts with a password must confirm with it; Google-only accounts confirm by typing DELETE.
 */
async function deleteAccount(userId, { password, confirm }) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw unauthorized();
  if (user.passwordHash) {
    if (!password || !(await bcrypt.compare(password, user.passwordHash))) {
      throw unauthorized('Password is incorrect.');
    }
  } else if (confirm !== 'DELETE') {
    throw badRequest('Type DELETE to confirm.', [{ field: 'confirm', message: 'Type DELETE to confirm' }]);
  }
  await prisma.user.delete({ where: { id: userId } });
}

module.exports = { register, login, deleteAccount };
