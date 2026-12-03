// Project recommendations: suggest practical projects that exercise a student's
// priority gaps. Pure function.
//
// Rules:
//   gapScore(skill)  = weight x gap          (from the analysis of the target role)
//   projectScore     = sum of gapScore over the gap skills the project develops
//   A project must develop at least one gap skill to be recommended.
//   If the student's average level across the role is below Basic (< 1), ADVANCED
//   projects are left out (they assume foundations the student does not have yet).
//   Order: score desc, then easier first, then title.
const DIFFICULTY_RANK = { BEGINNER: 1, INTERMEDIATE: 2, ADVANCED: 3 };

/**
 * @param {object} input
 * @param {Array} input.units      analysis units for the target role ({ skillId, skillName, weight, gap, currentLevel })
 * @param {Array} input.projects   [{ id, title, difficulty, skills: [{ id, name }] }]
 * @param {number} [input.limit]
 */
function recommendProjects({ units, projects, limit = 4 }) {
  const gapScore = new Map(units.filter((u) => u.gap > 0).map((u) => [u.skillId, u.weight * u.gap]));
  if (!gapScore.size) return [];

  const avgLevel = units.reduce((sum, u) => sum + u.currentLevel, 0) / Math.max(1, units.length);
  const maxDifficulty = avgLevel < 1 ? DIFFICULTY_RANK.INTERMEDIATE : DIFFICULTY_RANK.ADVANCED;

  const scored = [];
  for (const p of projects) {
    if (DIFFICULTY_RANK[p.difficulty] > maxDifficulty) continue;
    const develops = p.skills.filter((s) => gapScore.has(s.id));
    if (!develops.length) continue;
    const score = develops.reduce((sum, s) => sum + gapScore.get(s.id), 0);
    scored.push({
      projectId: p.id,
      title: p.title,
      difficulty: p.difficulty,
      score,
      developsSkillIds: develops.map((s) => s.id),
      reason: `Builds ${develops.map((s) => s.name).join(', ')}: ${develops.length} of your priority gap${develops.length > 1 ? 's' : ''}.`,
    });
  }

  return scored
    .sort((a, b) => b.score - a.score || DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty] || a.title.localeCompare(b.title))
    .slice(0, limit);
}

module.exports = { recommendProjects, DIFFICULTY_RANK };
