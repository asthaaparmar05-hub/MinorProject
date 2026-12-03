// Roadmap generation and task progress (database side).
const prisma = require('../config/database');
const { notFound, unprocessable } = require('../utils/apiResponse');
const { levelLabel } = require('../utils/levels');
const { planRoadmap } = require('./roadmapPlanner.service');
const { recommendProjects } = require('./projectRecommendation.service');

const projectInclude = { skills: { include: { skill: { select: { id: true, name: true } } } } };

function toProjectInput(p) {
  return { id: p.id, title: p.title, difficulty: p.difficulty, skills: p.skills.map((s) => ({ id: s.skill.id, name: s.skill.name })) };
}

function toUnit(r) {
  return {
    skillId: r.skillId, skillName: r.skillName, category: r.category, importance: r.importance, weight: r.weight,
    requiredLevel: r.requiredLevel, currentLevel: r.currentLevel, gap: r.gapLevel, priority: r.priority,
    groupLabel: r.groupLabel, alternatives: r.alternatives,
  };
}

async function loadAnalysisUnits(analysis) {
  const rows = await prisma.analysisSkillResult.findMany({
    where: { analysisId: analysis.id, roleId: analysis.targetRoleId },
    orderBy: { sortOrder: 'asc' },
  });
  return rows.map(toUnit);
}

async function generateRoadmap(userId, analysisId) {
  const analysis = await prisma.analysis.findFirst({
    where: { id: analysisId, userId },
    include: { roadmap: { select: { id: true } }, targetRole: { select: { name: true } } },
  });
  if (!analysis) throw notFound('Analysis not found.');
  if (analysis.roadmap) return { roadmap: await getRoadmap(userId, analysis.roadmap.id), created: false };

  const units = await loadAnalysisUnits(analysis);
  const gapUnits = units.filter((u) => u.gap > 0);
  if (!gapUnits.length) {
    throw unprocessable(
      `You already meet every requirement for ${analysis.targetRole.name}, so there is nothing to plan. Run an analysis for another target role.`,
    );
  }
  const gapSkillIds = gapUnits.map((u) => u.skillId);

  const [prereqRows, skills, resources, projects] = await Promise.all([
    prisma.skillPrerequisite.findMany({ where: { skillId: { in: gapSkillIds } } }),
    prisma.skill.findMany({ where: { id: { in: gapSkillIds } }, select: { id: true, category: true, learningFocus: true } }),
    prisma.learningResource.findMany({ where: { skillId: { in: gapSkillIds } }, orderBy: { sortOrder: 'asc' } }),
    prisma.project.findMany({ include: projectInclude }),
  ]);

  const prerequisites = new Map();
  for (const p of prereqRows) {
    if (!prerequisites.has(p.skillId)) prerequisites.set(p.skillId, new Set());
    prerequisites.get(p.skillId).add(p.prerequisiteId);
  }
  const resourcesBySkill = new Map();
  for (const r of resources) {
    if (!resourcesBySkill.has(r.skillId)) resourcesBySkill.set(r.skillId, []);
    resourcesBySkill.get(r.skillId).push(r);
  }
  const projectInputs = projects.map(toProjectInput);
  const recommended = recommendProjects({ units, projects: projectInputs, limit: 4 });
  const tasks = planRoadmap({
    gapUnits,
    prerequisites,
    skillInfo: new Map(skills.map((s) => [s.id, s])),
    resourcesBySkill,
    recommendedProjects: recommended,
    projects: projectInputs,
  });

  const roadmap = await prisma.roadmap.create({
    data: {
      analysisId: analysis.id,
      userId,
      roleId: analysis.targetRoleId,
      title: `${analysis.targetRole.name} roadmap`,
      tasks: { createMany: { data: tasks } },
      projects: { createMany: { data: recommended.map((p) => ({ projectId: p.projectId, score: p.score, reason: p.reason })) } },
    },
    select: { id: true },
  });
  return { roadmap: await getRoadmap(userId, roadmap.id), created: true };
}

function summarize(tasks) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'COMPLETED').length;
  const inProgress = tasks.filter((t) => t.status === 'IN_PROGRESS').length;
  return {
    total, completed, inProgress, notStarted: total - completed - inProgress,
    completionPercent: total ? Math.round((completed / total) * 100) : 0,
  };
}

function formatProject(p, gapSkillIds = new Set()) {
  return {
    id: p.id, slug: p.slug, title: p.title, description: p.description, difficulty: p.difficulty,
    prerequisites: p.prerequisites, steps: p.steps, resourceTitle: p.resourceTitle, resourceUrl: p.resourceUrl,
    skills: p.skills.map((s) => ({ id: s.skill.id, name: s.skill.name, isGap: gapSkillIds.has(s.skill.id) })),
  };
}

async function getRoadmap(userId, id) {
  const roadmap = await prisma.roadmap.findFirst({
    where: { id, userId },
    include: {
      role: { select: { id: true, name: true } },
      analysis: { select: { id: true, createdAt: true, targetFitScore: true } },
      tasks: {
        orderBy: { sequence: 'asc' },
        include: {
          skill: { select: { name: true, category: true } },
          suggestedProject: { select: { id: true, title: true } },
        },
      },
      projects: { orderBy: { score: 'desc' }, include: { project: { include: projectInclude } } },
    },
  });
  if (!roadmap) throw notFound('Roadmap not found.');
  const gapSkillIds = new Set(roadmap.tasks.map((t) => t.skillId));
  return {
    id: roadmap.id,
    title: roadmap.title,
    createdAt: roadmap.createdAt,
    role: roadmap.role,
    analysis: roadmap.analysis,
    progress: summarize(roadmap.tasks),
    tasks: roadmap.tasks.map((t) => ({
      id: t.id, sequence: t.sequence, skillId: t.skillId, skillName: t.skill.name, category: t.skill.category,
      title: t.title, description: t.description,
      currentLevel: t.currentLevel, currentLabel: levelLabel(t.currentLevel),
      targetLevel: t.targetLevel, targetLabel: levelLabel(t.targetLevel),
      priority: t.priority, importance: t.importance, orderReason: t.orderReason,
      resourceTitle: t.resourceTitle, resourceUrl: t.resourceUrl,
      suggestedProject: t.suggestedProject, status: t.status, completedAt: t.completedAt, updatedAt: t.updatedAt,
    })),
    projects: roadmap.projects.map((rp) => ({ ...formatProject(rp.project, gapSkillIds), score: rp.score, reason: rp.reason })),
  };
}

async function listRoadmaps(userId) {
  const rows = await prisma.roadmap.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: { role: { select: { id: true, name: true } }, tasks: { select: { status: true } } },
  });
  return rows.map((r) => ({ id: r.id, title: r.title, createdAt: r.createdAt, analysisId: r.analysisId, role: r.role, progress: summarize(r.tasks) }));
}

async function updateTaskStatus(userId, taskId, status) {
  // Ownership through the parent roadmap.
  const task = await prisma.roadmapTask.findFirst({ where: { id: taskId, roadmap: { userId } }, select: { id: true, roadmapId: true } });
  if (!task) throw notFound('Task not found.');
  await prisma.roadmapTask.update({
    where: { id: taskId },
    data: { status, completedAt: status === 'COMPLETED' ? new Date() : null },
  });
  return getRoadmap(userId, task.roadmapId);
}

/** Recommended projects: from a roadmap (saved), else computed from the latest analysis. */
async function getRecommendedProjects(userId, { roadmapId } = {}) {
  if (roadmapId) {
    const roadmap = await getRoadmap(userId, roadmapId);
    return { source: 'roadmap', roadmapId: roadmap.id, roleName: roadmap.role.name, projects: roadmap.projects };
  }
  const latestRoadmap = await prisma.roadmap.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' }, select: { id: true } });
  if (latestRoadmap) return getRecommendedProjects(userId, { roadmapId: latestRoadmap.id });

  const analysis = await prisma.analysis.findFirst({
    where: { userId }, orderBy: { createdAt: 'desc' }, include: { targetRole: { select: { name: true } } },
  });
  if (!analysis) return { source: 'none', projects: [] };
  const units = await loadAnalysisUnits(analysis);
  const projects = await prisma.project.findMany({ include: projectInclude });
  const recs = recommendProjects({ units, projects: projects.map(toProjectInput), limit: 4 });
  const byId = new Map(projects.map((p) => [p.id, p]));
  const gapSkillIds = new Set(units.filter((u) => u.gap > 0).map((u) => u.skillId));
  return {
    source: 'analysis',
    analysisId: analysis.id,
    roleName: analysis.targetRole.name,
    projects: recs.map((r) => ({ ...formatProject(byId.get(r.projectId), gapSkillIds), score: r.score, reason: r.reason })),
  };
}

module.exports = { generateRoadmap, getRoadmap, listRoadmaps, updateTaskStatus, getRecommendedProjects, summarize };
