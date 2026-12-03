// Skill-gap analysis and role-fit scoring. Pure functions: same input, same output.
//
// ---------------------------------------------------------------------------
// FORMULA (formula version "requirement-capped-v1")
//
// For each requirement i of a role:
//   r_i = required level (1..3), s_i = student's confirmed level (0..3), w_i = weight (H=3, M=2, L=1)
//   gap_i = max(0, r_i - s_i)
//
//   Role fit (%) = sum(w_i * min(s_i, r_i)) / sum(w_i * r_i) * 100
//
// Why min(s_i, r_i): fit measures how much of the role's requirement is covered.
// Meeting every requirement gives exactly 100%, and being Strong in a skill the role
// only needs at Basic level cannot hide a missing skill elsewhere.
//
// The synopsis formula sum(w_i * s_i) / (3 * sum(w_i)) * 100 is also calculated and
// stored as `proficiencyIndex` for transparency. It measures absolute proficiency in
// the role's skills, and is shown in the UI's "How is this calculated?" panel.
//
// Alternative groups ("Java or C++ or Python") count as ONE requirement, using the
// student's best skill in the group.
//
// Unconfirmed resume detections and skills not in the profile both count as 0, but
// are labelled differently so the student knows which ones to confirm.
// ---------------------------------------------------------------------------
const { IMPORTANCE_WEIGHT, MAX_LEVEL, levelLabel, importanceLabel, gapPriority } = require('../utils/levels');

const FORMULA_VERSION = 'requirement-capped-v1';

const round1 = (n) => Math.round(n * 10) / 10;

/** Convert StudentSkill rows into Map(skillId -> { level, state }). */
function buildStudentLevels(studentSkills) {
  const map = new Map();
  for (const s of studentSkills) {
    if (s.status === 'CONFIRMED') map.set(s.skillId, { level: s.proficiency ?? 0, state: 'CONFIRMED' });
    else if (s.status === 'PENDING') map.set(s.skillId, { level: 0, state: 'DETECTED_UNCONFIRMED' });
    // REJECTED: the student said the detection was wrong, treat as not in profile.
  }
  return map;
}

function currentFor(skillId, studentLevels) {
  return studentLevels.get(skillId) || { level: 0, state: 'NOT_IN_PROFILE' };
}

/**
 * Collapse role requirements into units. A unit is a single skill, or a group of
 * alternatives where the student's best option is chosen.
 * requirement: { skillId, skillName, category, importance, minimumLevel, groupKey, groupLabel, sortOrder }
 */
function buildUnits(requirements, studentLevels) {
  const ordered = [...requirements].sort((a, b) => a.sortOrder - b.sortOrder);
  const units = [];
  const groups = new Map();
  for (const req of ordered) {
    if (!req.groupKey) {
      units.push({ options: [req], groupLabel: null });
    } else if (groups.has(req.groupKey)) {
      groups.get(req.groupKey).options.push(req);
    } else {
      const unit = { options: [req], groupLabel: req.groupLabel };
      groups.set(req.groupKey, unit);
      units.push(unit);
    }
  }

  const stateRank = { CONFIRMED: 0, DETECTED_UNCONFIRMED: 1, NOT_IN_PROFILE: 2 };
  return units.map((unit, index) => {
    // Best option: highest level; tie -> confirmed/detected over unknown; then catalogue order.
    const chosen = unit.options
      .map((opt) => ({ opt, cur: currentFor(opt.skillId, studentLevels) }))
      .sort((a, b) => b.cur.level - a.cur.level || stateRank[a.cur.state] - stateRank[b.cur.state] || a.opt.sortOrder - b.opt.sortOrder)[0];
    const req = chosen.opt;
    const requiredLevel = req.minimumLevel;
    const currentLevel = Math.max(0, Math.min(MAX_LEVEL, chosen.cur.level));
    const gap = Math.max(0, requiredLevel - currentLevel);
    const weight = IMPORTANCE_WEIGHT[req.importance];
    return {
      skillId: req.skillId,
      skillName: req.skillName,
      category: req.category,
      importance: req.importance,
      weight,
      requiredLevel,
      currentLevel,
      currentState: chosen.cur.state,
      gap,
      priority: gapPriority(gap),
      status: gap === 0 ? 'MET' : currentLevel > 0 ? 'PARTIAL' : 'MISSING',
      groupLabel: unit.groupLabel,
      alternatives: unit.options.filter((o) => o.skillId !== req.skillId).map((o) => o.skillName),
      sortOrder: index,
    };
  });
}

function explainUnit(u) {
  const need = `${levelLabel(u.requiredLevel)} (${importanceLabel(u.importance).toLowerCase()} importance)`;
  const group = u.groupLabel
    ? `Any one of: ${[u.skillName, ...u.alternatives].join(', ')}. Your best option is ${u.skillName}. `
    : '';
  if (u.status === 'MET') {
    return `${group}Requirement met: you are ${levelLabel(u.currentLevel)}; the role needs ${need}.`;
  }
  if (u.currentState === 'DETECTED_UNCONFIRMED') {
    return `${group}Detected in your resume but not confirmed yet, so it counts as None. Confirm it on My Skills. The role needs ${need}.`;
  }
  if (u.currentState === 'NOT_IN_PROFILE') {
    return `${group}Not in your skill profile, so it counts as None. The role needs ${need}.`;
  }
  const label = u.priority === 'HIGH' ? 'high-priority gap' : 'improvement needed';
  const you = u.currentLevel === 0 ? 'You marked this as None' : `You are ${levelLabel(u.currentLevel)}`;
  return `${group}${you}; the role needs ${need}. Gap of ${u.gap}: ${label}.`;
}

function fitBand(fit) {
  if (fit >= 80) return "Strong current overlap with this role's requirements.";
  if (fit >= 60) return 'Good overlap; a few requirements still need work.';
  if (fit >= 40) return 'Partial overlap; several important skills need work.';
  return 'Early stage for this role; many core requirements are not in your profile yet.';
}

function listNames(units, fmt = (u) => u.skillName, max = 6) {
  const names = units.slice(0, max).map(fmt);
  return units.length > max ? `${names.join(', ')} and ${units.length - max} more` : names.join(', ');
}

/**
 * Evaluate one role.
 * role: { id, name, requirements: [...] } (see buildUnits)
 */
function evaluateRole(role, studentLevels) {
  const units = buildUnits(role.requirements, studentLevels).map((u) => ({ ...u, explanation: explainUnit(u) }));

  let covered = 0;
  let required = 0;
  let absolute = 0;
  let weights = 0;
  for (const u of units) {
    covered += u.weight * Math.min(u.currentLevel, u.requiredLevel);
    required += u.weight * u.requiredLevel;
    absolute += u.weight * u.currentLevel;
    weights += u.weight;
  }
  const fitScore = required > 0 ? round1((covered / required) * 100) : 0;
  const proficiencyIndex = weights > 0 ? round1((absolute / (MAX_LEVEL * weights)) * 100) : 0;

  const met = units.filter((u) => u.status === 'MET');
  const partial = units.filter((u) => u.status === 'PARTIAL');
  const missing = units.filter((u) => u.status === 'MISSING');
  const unconfirmed = units.filter((u) => u.status !== 'MET' && u.currentState === 'DETECTED_UNCONFIRMED');
  const biggest = [...partial, ...missing].sort((a, b) => b.weight * b.gap - a.weight * a.gap || b.weight - a.weight)[0];

  const explanation = [];
  if (met.length) explanation.push(`Matched: ${listNames(met)}.`);
  if (partial.length) {
    explanation.push(
      `Needs improvement: ${listNames(partial, (u) => `${u.skillName} (${levelLabel(u.currentLevel)} -> ${levelLabel(u.requiredLevel)})`)}.`,
    );
  }
  if (missing.length) explanation.push(`Missing: ${listNames(missing)}.`);
  if (biggest) {
    explanation.push(
      `Biggest impact: ${biggest.skillName} (${importanceLabel(biggest.importance).toLowerCase()} importance, gap ${biggest.gap}).`,
    );
  }
  if (unconfirmed.length) {
    explanation.push(`Detected but not confirmed: ${listNames(unconfirmed)}. Confirm them to count.`);
  }

  return {
    roleId: role.id,
    roleName: role.name,
    fitScore,
    proficiencyIndex,
    metCount: met.length,
    partialCount: partial.length,
    missingCount: missing.length,
    summary: fitBand(fitScore),
    explanation,
    units,
  };
}

/**
 * Rank evaluated roles. Preferences never change the score; they are only a flag.
 * Order: fit score desc, then proficiency index desc, then role name (stable, reproducible).
 */
function rankRoles(evaluations, preferredRoleIds = []) {
  const preferred = new Set(preferredRoleIds);
  return [...evaluations]
    .sort((a, b) => b.fitScore - a.fitScore || b.proficiencyIndex - a.proficiencyIndex || a.roleName.localeCompare(b.roleName))
    .map((e, i) => ({ ...e, rank: i + 1, isPreferred: preferred.has(e.roleId) }));
}

module.exports = { FORMULA_VERSION, buildStudentLevels, buildUnits, evaluateRole, rankRoles };
