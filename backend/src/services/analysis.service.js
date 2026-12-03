// Analysis orchestration: evaluates the student against EVERY role (career matching),
// picks a target role (chosen, or the top match), and saves an immutable snapshot.
const prisma = require('../config/database');
const { notFound, unprocessable } = require('../utils/apiResponse');
const { levelLabel } = require('../utils/levels');
const { FORMULA_VERSION, buildStudentLevels, evaluateRole, rankRoles } = require('./gapAnalysis.service');
const { loadRolesWithRequirements, toRoleInput } = require('./roles.service');

async function createAnalysis(userId, { targetRoleId } = {}) {
  const [roles, studentSkills, profile] = await Promise.all([
    loadRolesWithRequirements(),
    prisma.studentSkill.findMany({ where: { userId }, select: { skillId: true, status: true, proficiency: true } }),
    prisma.studentProfile.findUnique({ where: { userId }, select: { preferredRoles: { select: { id: true } } } }),
  ]);

  if (targetRoleId && !roles.some((r) => r.id === targetRoleId)) throw notFound('Career role not found.');
  const confirmed = studentSkills.filter((s) => s.status === 'CONFIRMED');
  if (!confirmed.length) {
    throw unprocessable(
      'Confirm at least one skill before running an analysis. Upload a resume or add skills on My Skills.',
    );
  }

  const levels = buildStudentLevels(studentSkills);
  const preferredIds = profile?.preferredRoles.map((r) => r.id) || [];
  const ranked = rankRoles(roles.map((r) => evaluateRole(toRoleInput(r), levels)), preferredIds);
  const target = targetRoleId ? ranked.find((e) => e.roleId === targetRoleId) : ranked[0];

  const analysis = await prisma.analysis.create({
    data: {
      userId,
      targetRoleId: target.roleId,
      targetChosen: Boolean(targetRoleId),
      targetFitScore: target.fitScore,
      formulaVersion: FORMULA_VERSION,
      skillsConsidered: confirmed.length,
      roleMatches: {
        createMany: {
          data: ranked.map((e) => ({
            roleId: e.roleId, roleName: e.roleName, fitScore: e.fitScore, proficiencyIndex: e.proficiencyIndex,
            rank: e.rank, metCount: e.metCount, partialCount: e.partialCount, missingCount: e.missingCount,
            isPreferred: e.isPreferred, summary: e.summary, explanation: e.explanation,
          })),
        },
      },
      skillResults: {
        createMany: {
          data: ranked.flatMap((e) =>
            e.units.map((u) => ({
              roleId: e.roleId, skillId: u.skillId, skillName: u.skillName, category: u.category,
              importance: u.importance, weight: u.weight, requiredLevel: u.requiredLevel, currentLevel: u.currentLevel,
              currentState: u.currentState, gapLevel: u.gap, priority: u.priority, status: u.status,
              groupLabel: u.groupLabel, alternatives: u.alternatives, explanation: u.explanation, sortOrder: u.sortOrder,
            })),
          ),
        },
      },
    },
    select: { id: true },
  });

  return getAnalysis(userId, analysis.id);
}

function formatMatch(m) {
  return {
    roleId: m.roleId, roleName: m.roleName, roleSlug: m.role?.slug, category: m.role?.category,
    fitScore: m.fitScore, proficiencyIndex: m.proficiencyIndex, rank: m.rank,
    counts: { met: m.metCount, partial: m.partialCount, missing: m.missingCount },
    isPreferred: m.isPreferred, summary: m.summary, explanation: m.explanation,
  };
}

function formatGap(r) {
  return {
    skillId: r.skillId, skillName: r.skillName, category: r.category, importance: r.importance, weight: r.weight,
    requiredLevel: r.requiredLevel, requiredLabel: levelLabel(r.requiredLevel),
    currentLevel: r.currentLevel, currentLabel: levelLabel(r.currentLevel), currentState: r.currentState,
    gap: r.gapLevel, priority: r.priority, status: r.status,
    groupLabel: r.groupLabel, alternatives: r.alternatives, explanation: r.explanation,
  };
}

async function findOwned(userId, id) {
  const analysis = await prisma.analysis.findFirst({
    where: { id, userId },
    include: {
      targetRole: { select: { id: true, name: true, slug: true } },
      roadmap: { select: { id: true } },
    },
  });
  if (!analysis) throw notFound('Analysis not found.');
  return analysis;
}

async function getMatches(userId, id) {
  await findOwned(userId, id);
  const matches = await prisma.analysisRoleMatch.findMany({
    where: { analysisId: id },
    include: { role: { select: { slug: true, category: true } } },
    orderBy: { rank: 'asc' },
  });
  return matches.map(formatMatch);
}

/** Skill-by-skill gap details for the target role, or another role in the same snapshot. */
async function getGaps(userId, id, roleId) {
  const analysis = await findOwned(userId, id);
  const forRole = roleId || analysis.targetRoleId;
  const [rows, match] = await Promise.all([
    prisma.analysisSkillResult.findMany({ where: { analysisId: id, roleId: forRole }, orderBy: { sortOrder: 'asc' } }),
    prisma.analysisRoleMatch.findUnique({
      where: { analysisId_roleId: { analysisId: id, roleId: forRole } },
      include: { role: { select: { slug: true, category: true } } },
    }),
  ]);
  if (!match) throw notFound('This role is not part of the analysis.');
  return { role: formatMatch(match), gaps: rows.map(formatGap) };
}

async function getAnalysis(userId, id, { roleId } = {}) {
  const analysis = await findOwned(userId, id);
  const [matches, detail] = await Promise.all([getMatches(userId, id), getGaps(userId, id, roleId)]);
  return {
    id: analysis.id,
    createdAt: analysis.createdAt,
    formulaVersion: analysis.formulaVersion,
    skillsConsidered: analysis.skillsConsidered,
    targetChosen: analysis.targetChosen,
    targetRole: { ...analysis.targetRole, fitScore: analysis.targetFitScore },
    roadmapId: analysis.roadmap?.id || null,
    viewingRole: detail.role,
    gaps: detail.gaps,
    matches,
  };
}

async function getLatest(userId) {
  const latest = await prisma.analysis.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' }, select: { id: true } });
  return latest ? getAnalysis(userId, latest.id) : null;
}

async function getHistory(userId, limit = 50) {
  const rows = await prisma.analysis.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit,
    include: {
      targetRole: { select: { id: true, name: true } },
      roadmap: { select: { id: true } },
      roleMatches: { select: { roleId: true, roleName: true, fitScore: true, rank: true }, orderBy: { rank: 'asc' } },
    },
  });
  return rows.map((a) => ({
    id: a.id,
    createdAt: a.createdAt,
    targetRole: a.targetRole,
    targetFitScore: a.targetFitScore,
    targetChosen: a.targetChosen,
    skillsConsidered: a.skillsConsidered,
    roadmapId: a.roadmap?.id || null,
    topMatch: a.roleMatches[0] ? { roleName: a.roleMatches[0].roleName, fitScore: a.roleMatches[0].fitScore } : null,
    roleScores: a.roleMatches.map((m) => ({ roleId: m.roleId, roleName: m.roleName, fitScore: m.fitScore })),
  }));
}

module.exports = { createAnalysis, getAnalysis, getLatest, getHistory, getGaps, getMatches };
