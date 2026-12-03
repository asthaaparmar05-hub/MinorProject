// Skill normalisation: maps spelling variants and aliases to one canonical skill.
//
// The dictionary (skills + aliases + related terms) is loaded from the database
// and cached in memory. Reference data only changes when the seed runs, which
// happens on deploy, so a short cache is safe.
const prisma = require('../config/database');
const { normalizeTerm, escapeRegExp } = require('../utils/text');

const CACHE_MS = 10 * 60 * 1000;
let cache = null;

/**
 * Build a matcher for one dictionary term.
 * Word boundaries are custom because skill names contain + # . / (C++, C#, Node.js, CI/CD):
 * - a term may not be glued to letters, digits, +, #, _ or & on either side
 * - "js" inside "node.js" and "py" inside "app.py" are not matches (dot-joined words)
 * Single-letter case-sensitive names (C, R) must also appear in a list-like context
 * ("Languages: C, C++" / "Python and R") so initials in names ("Rahul R.") are ignored.
 */
function buildMatcher(term) {
  const cs = term.caseSensitive;
  const source = cs ? term.alias.trim() : term.normalizedAlias;
  const body = escapeRegExp(source).replace(/ /g, '\\s+');
  const word = cs ? 'A-Za-z0-9' : 'a-z0-9';
  let pre = `(?<![${word}+#_&])(?<![${word}]\\.)`;
  let post = `(?![${word}+#_&])(?!\\.[${word}])`;
  if (cs && source.length <= 2) {
    pre += '(?<=(?:^|[,/(:|;\\u2022\\u00b7]|\\band|\\bin|\\bwith)[ \\t]*)';
    post += '(?=[ \\t]*(?:$|[,/)|;]|and\\b|programming\\b|language\\b))';
  }
  return {
    skillId: term.skillId,
    alias: term.alias,
    kind: term.kind,
    caseSensitive: cs,
    length: source.length,
    regex: new RegExp(pre + body + post, cs ? 'gm' : 'g'),
  };
}

/** Pure: build an in-memory dictionary from skill rows and alias rows. */
function buildDictionary(skills, aliases) {
  const skillsById = new Map(skills.map((s) => [s.id, s]));
  const aliasIndex = new Map(); // normalized alias (ALIAS kind only) -> skill
  for (const a of aliases) {
    if (a.kind === 'ALIAS') aliasIndex.set(a.normalizedAlias, skillsById.get(a.skillId));
  }
  // Canonical names always resolve, even when they are excluded from text matching (e.g. "Go").
  for (const s of skills) aliasIndex.set(normalizeTerm(s.name), s);

  return {
    skillsById,
    aliasIndex,
    matchers: aliases.map(buildMatcher),
  };
}

async function getDictionary({ refresh = false } = {}) {
  if (!refresh && cache && Date.now() - cache.loadedAt < CACHE_MS) return cache.dictionary;
  const [skills, aliases] = await Promise.all([
    prisma.skill.findMany({ select: { id: true, slug: true, name: true, category: true, impliesSkillId: true } }),
    prisma.skillAlias.findMany({ select: { skillId: true, alias: true, normalizedAlias: true, kind: true, caseSensitive: true } }),
  ]);
  const dictionary = buildDictionary(skills, aliases);
  cache = { dictionary, loadedAt: Date.now() };
  return dictionary;
}

/**
 * Pure: resolve a user-typed term ("JS", "ReactJS", "Machine-Learning") to a canonical
 * skill, or null. Only true aliases are used: related terms are never silently mapped.
 */
function resolveSkill(term, dictionary) {
  const key = normalizeTerm(term || '');
  if (!key) return null;
  return dictionary.aliasIndex.get(key) || null;
}

module.exports = { buildDictionary, buildMatcher, getDictionary, resolveSkill };
