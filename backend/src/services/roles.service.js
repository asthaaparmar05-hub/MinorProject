const prisma = require('../config/database');
const { notFound } = require('../utils/apiResponse');
const { IMPORTANCE_WEIGHT, levelLabel } = require('../utils/levels');

const requirementInclude = {
  requirements: {
    include: { skill: { select: { id: true, name: true, slug: true, category: true } } },
    orderBy: { sortOrder: 'asc' },
  },
};

/** Role -> plain input for gapAnalysis.evaluateRole */
function toRoleInput(role) {
  return {
    id: role.id,
    name: role.name,
    requirements: role.requirements.map((r) => ({
      skillId: r.skillId, skillName: r.skill.name, category: r.skill.category, importance: r.importance,
      minimumLevel: r.minimumLevel, groupKey: r.groupKey, groupLabel: r.groupLabel, sortOrder: r.sortOrder,
    })),
  };
}

async function loadRolesWithRequirements() {
  return prisma.careerRole.findMany({ include: requirementInclude, orderBy: { name: 'asc' } });
}

/** Requirements grouped the way students should read them (alternatives together). */
function groupRequirements(requirements) {
  const out = [];
  const groups = new Map();
  for (const r of requirements) {
    const skill = { id: r.skill.id, name: r.skill.name, slug: r.skill.slug, category: r.skill.category };
    if (r.groupKey && groups.has(r.groupKey)) {
      groups.get(r.groupKey).skills.push(skill);
      continue;
    }
    const item = {
      label: r.groupLabel || r.skill.name,
      isGroup: Boolean(r.groupKey),
      importance: r.importance,
      weight: IMPORTANCE_WEIGHT[r.importance],
      minimumLevel: r.minimumLevel,
      minimumLevelLabel: levelLabel(r.minimumLevel),
      skills: [skill],
    };
    if (r.groupKey) groups.set(r.groupKey, item);
    out.push(item);
  }
  return out;
}

async function listRoles() {
  const roles = await prisma.careerRole.findMany({ include: requirementInclude, orderBy: { name: 'asc' } });
  return roles.map((r) => ({
    id: r.id, slug: r.slug, name: r.name, category: r.category, description: r.description,
    requirementCount: groupRequirements(r.requirements).length,
  }));
}

async function getRole(id) {
  const role = await prisma.careerRole.findUnique({ where: { id }, include: requirementInclude });
  if (!role) throw notFound('Career role not found.');
  return {
    id: role.id, slug: role.slug, name: role.name, category: role.category, description: role.description,
    sourceNotes: role.sourceNotes, lastReviewedAt: role.lastReviewedAt,
    requirements: groupRequirements(role.requirements),
  };
}

module.exports = { listRoles, getRole, loadRolesWithRequirements, toRoleInput };
