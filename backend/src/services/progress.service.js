// Progress summary for the dashboard and progress page. Everything is calculated
// from saved records (task statuses, analyses), never from hard-coded values.
const prisma = require('../config/database');
const { listRoadmaps } = require('./roadmap.service');
const { getHistory } = require('./analysis.service');
const profileService = require('./profile.service');

async function getProgress(userId) {
  const [roadmaps, history, skillCounts, resumeCount, profile] = await Promise.all([
    listRoadmaps(userId),
    getHistory(userId, 20),
    prisma.studentSkill.groupBy({ by: ['status'], where: { userId }, _count: { _all: true } }),
    prisma.resume.count({ where: { userId, status: 'PROCESSED' } }),
    profileService.getProfile(userId),
  ]);

  const countOf = (status) => skillCounts.find((c) => c.status === status)?._count._all || 0;
  const current = roadmaps[0] || null;
  const totals = roadmaps.reduce(
    (acc, r) => ({
      total: acc.total + r.progress.total,
      completed: acc.completed + r.progress.completed,
      inProgress: acc.inProgress + r.progress.inProgress,
    }),
    { total: 0, completed: 0, inProgress: 0 },
  );

  // Fit trend for the latest target role, oldest first, from saved snapshots.
  const latest = history[0];
  const trend = latest
    ? [...history]
        .reverse()
        .map((a) => ({ analysisId: a.id, createdAt: a.createdAt, fitScore: a.roleScores.find((s) => s.roleId === latest.targetRole.id)?.fitScore ?? null }))
        .filter((p) => p.fitScore !== null)
    : [];

  return {
    profile: { exists: Boolean(profile), completeness: profileService.completeness(profile) },
    skills: { confirmed: countOf('CONFIRMED'), pending: countOf('PENDING'), rejected: countOf('REJECTED') },
    resumes: { processed: resumeCount },
    currentRoadmap: current,
    roadmaps,
    tasks: {
      ...totals,
      notStarted: totals.total - totals.completed - totals.inProgress,
      completionPercent: totals.total ? Math.round((totals.completed / totals.total) * 100) : 0,
    },
    analyses: history,
    trend: latest ? { roleName: latest.targetRole.name, points: trend } : null,
  };
}

module.exports = { getProgress };
