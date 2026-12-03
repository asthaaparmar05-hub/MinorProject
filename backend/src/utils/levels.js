// Proficiency scale and importance weights, defined once and used everywhere.

const LEVEL_LABELS = ['None', 'Basic', 'Intermediate', 'Strong'];
const IMPORTANCE_WEIGHT = { HIGH: 3, MEDIUM: 2, LOW: 1 };
const MAX_LEVEL = 3;

const levelLabel = (level) => LEVEL_LABELS[level] ?? 'Unknown';
const importanceLabel = (importance) => ({ HIGH: 'High', MEDIUM: 'Medium', LOW: 'Low' })[importance] ?? importance;

/** Gap interpretation from the plan: 0 met, 1 improvement needed, >=2 high priority. */
function gapPriority(gap) {
  if (gap <= 0) return 'MET';
  if (gap === 1) return 'IMPROVE';
  return 'HIGH';
}

module.exports = { LEVEL_LABELS, IMPORTANCE_WEIGHT, MAX_LEVEL, levelLabel, importanceLabel, gapPriority };
