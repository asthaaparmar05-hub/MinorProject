// Roadmap planning: turns priority gaps into an ordered list of learning tasks. Pure function.
//
// ORDERING RULES (documented, deterministic):
//   1. Only skills with a positive gap become tasks.
//   2. priorityScore = weight x gap (High importance = 3, Medium = 2, Low = 1).
//      Sort by priorityScore desc, then weight desc, then gap desc, then skill name.
//   3. Prerequisite adjustment: if a task's prerequisite skill is ALSO a task, the
//      prerequisite is scheduled first (e.g. Machine Learning before Deep Learning),
//      even if its own score is lower. Among tasks whose prerequisites are done,
//      the highest-priority one goes next.
const { levelLabel, importanceLabel } = require('../utils/levels');

const DIFFICULTY_RANK = { BEGINNER: 1, INTERMEDIATE: 2, ADVANCED: 3 };

function sortByPriority(units) {
  return [...units].sort(
    (a, b) =>
      b.weight * b.gap - a.weight * a.gap ||
      b.weight - a.weight ||
      b.gap - a.gap ||
      a.skillName.localeCompare(b.skillName),
  );
}

/**
 * @param {Array} gapUnits    units with gap > 0 ({ skillId, skillName, weight, gap, importance, priority, currentLevel, requiredLevel, groupLabel, alternatives })
 * @param {Map<string, Set<string>>} prerequisites  skillId -> set of prerequisite skillIds
 */
function orderTasks(gapUnits, prerequisites = new Map()) {
  const byPriority = sortByPriority(gapUnits.filter((u) => u.gap > 0));
  const inPlan = new Set(byPriority.map((u) => u.skillId));
  const nameOf = new Map(byPriority.map((u) => [u.skillId, u.skillName]));

  const ordered = [];
  const remaining = [...byPriority];
  const remainingIds = new Set(inPlan);
  while (remaining.length) {
    let index = remaining.findIndex((u) => [...(prerequisites.get(u.skillId) || [])].every((p) => !remainingIds.has(p)));
    if (index === -1) index = 0; // only possible with a cycle; seed validation prevents cycles
    const [next] = remaining.splice(index, 1);
    remainingIds.delete(next.skillId);
    ordered.push(next);
  }

  return ordered.map((u) => {
    const dependents = byPriority
      .filter((other) => prerequisites.get(other.skillId)?.has(u.skillId))
      .map((other) => nameOf.get(other.skillId));
    let orderReason = `Priority score ${u.weight * u.gap} (${importanceLabel(u.importance).toLowerCase()} importance x gap ${u.gap}).`;
    if (dependents.length) orderReason += ` Learn this before ${dependents.join(', ')}, which build${dependents.length === 1 ? 's' : ''} on it.`;
    return { ...u, orderReason };
  });
}

/**
 * Build full task objects.
 * @param {object} input
 * @param {Array} input.gapUnits
 * @param {Map} input.prerequisites
 * @param {Map<string, {learningFocus?: string}>} input.skillInfo     skillId -> skill details
 * @param {Map<string, Array<{title, url}>>} input.resourcesBySkill   skillId -> curated resources
 * @param {Array} input.recommendedProjects  output of recommendProjects (preferred for task links)
 * @param {Array} input.projects             full catalogue [{ id, title, difficulty, skills: [{id}] }]
 */
function planRoadmap({ gapUnits, prerequisites, skillInfo, resourcesBySkill, recommendedProjects = [], projects = [] }) {
  const ordered = orderTasks(gapUnits, prerequisites);

  const projectFor = (skillId) => {
    const rec = recommendedProjects.find((p) => p.developsSkillIds.includes(skillId));
    if (rec) return { id: rec.projectId, title: rec.title };
    const fallback = projects
      .filter((p) => p.skills.some((s) => s.id === skillId))
      .sort((a, b) => DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty] || a.title.localeCompare(b.title))[0];
    return fallback ? { id: fallback.id, title: fallback.title } : null;
  };

  return ordered.map((u, i) => {
    const info = skillInfo.get(u.skillId) || {};
    const resource = (resourcesBySkill.get(u.skillId) || [])[0] || null;
    const project = projectFor(u.skillId);
    const target = levelLabel(u.requiredLevel);

    const title = u.currentLevel === 0
      ? `Learn ${u.skillName} (reach ${target})`
      : `Strengthen ${u.skillName}: ${levelLabel(u.currentLevel)} -> ${target}`;

    const parts = [];
    if (info.learningFocus) parts.push(`${info.category === 'SOFT_SKILL' ? 'Practise' : 'Focus on'}: ${info.learningFocus}.`);
    if (u.groupLabel) {
      parts.push(`This requirement accepts any one of ${[u.skillName, ...u.alternatives].join(', ')}; ${u.skillName} is your closest option.`);
    }
    if (project) parts.push(`Apply it in the project "${project.title}".`);

    return {
      sequence: i + 1,
      skillId: u.skillId,
      title,
      description: parts.join(' '),
      currentLevel: u.currentLevel,
      targetLevel: u.requiredLevel,
      priority: u.priority,
      importance: u.importance,
      orderReason: u.orderReason,
      resourceTitle: resource?.title || null,
      resourceUrl: resource?.url || null,
      suggestedProjectId: project?.id || null,
    };
  });
}

module.exports = { orderTasks, planRoadmap, sortByPriority };
