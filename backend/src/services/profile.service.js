const prisma = require('../config/database');
const { badRequest, conflict } = require('../utils/apiResponse');

const include = { preferredRoles: { select: { id: true, name: true, slug: true } } };

function format(profile) {
  if (!profile) return null;
  const { userId, ...rest } = profile;
  return rest;
}

async function getProfile(userId) {
  return format(await prisma.studentProfile.findUnique({ where: { userId }, include }));
}

async function checkRoleIds(ids) {
  if (!ids?.length) return;
  const count = await prisma.careerRole.count({ where: { id: { in: ids } } });
  if (count !== new Set(ids).size) {
    throw badRequest('One or more preferred roles do not exist.', [{ field: 'preferredRoleIds', message: 'Unknown role' }]);
  }
}

function toData({ name, preferredRoleIds, ...fields }, { creating }) {
  const data = { ...fields };
  if (preferredRoleIds) {
    const ids = [...new Set(preferredRoleIds)].map((id) => ({ id }));
    data.preferredRoles = creating ? { connect: ids } : { set: ids };
  }
  return data;
}

async function createProfile(userId, input) {
  const existing = await prisma.studentProfile.findUnique({ where: { userId }, select: { id: true } });
  if (existing) throw conflict('Profile already exists. Use PUT /api/profile to update it.');
  await checkRoleIds(input.preferredRoleIds);
  const [profile] = await prisma.$transaction([
    prisma.studentProfile.create({ data: { userId, ...toData(input, { creating: true }) }, include }),
    ...(input.name ? [prisma.user.update({ where: { id: userId }, data: { name: input.name } })] : []),
  ]);
  return format(profile);
}

/** Create-or-update, so the frontend can always PUT. */
async function upsertProfile(userId, input) {
  await checkRoleIds(input.preferredRoleIds);
  const [profile] = await prisma.$transaction([
    prisma.studentProfile.upsert({
      where: { userId },
      create: { userId, ...toData(input, { creating: true }) },
      update: toData(input, { creating: false }),
      include,
    }),
    ...(input.name ? [prisma.user.update({ where: { id: userId }, data: { name: input.name } })] : []),
  ]);
  return format(profile);
}

/** 0-100: how much of the profile is filled in (used for dashboard "next steps"). */
function completeness(profile) {
  if (!profile) return 0;
  const checks = [
    profile.college, profile.degree, profile.branch, profile.semester,
    profile.interests?.length, profile.projects?.length, profile.preferredRoles?.length,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

module.exports = { getProfile, createProfile, upsertProfile, completeness };
