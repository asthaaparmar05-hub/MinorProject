// Builds the real skill dictionary from prisma/data WITHOUT a database,
// using slugs as ids. Mirrors what prisma/seed.js writes.
const skills = require('../prisma/data/skills');
const { normalizeTerm } = require('../src/utils/text');
const { buildDictionary } = require('../src/services/skillNormalization.service');

function catalogueDictionary() {
  const skillRows = skills.map((s) => ({ id: s.slug, slug: s.slug, name: s.name, category: s.category, impliesSkillId: s.implies || null }));
  const aliasRows = [];
  for (const s of skills) {
    if (s.nameMatch !== 'none') {
      aliasRows.push({ skillId: s.slug, alias: s.name, kind: 'ALIAS', caseSensitive: s.nameMatch === 'case-sensitive' });
    }
    for (const a of s.aliases || []) aliasRows.push({ skillId: s.slug, alias: a, kind: 'ALIAS', caseSensitive: false });
    for (const a of s.caseSensitiveAliases || []) aliasRows.push({ skillId: s.slug, alias: a, kind: 'ALIAS', caseSensitive: true });
    for (const a of s.relatedTerms || []) aliasRows.push({ skillId: s.slug, alias: a, kind: 'RELATED_TERM', caseSensitive: false });
  }
  return buildDictionary(skillRows, aliasRows.map((a) => ({ ...a, normalizedAlias: normalizeTerm(a.alias) })));
}

/** Requirement row helper for scoring tests. */
function req(skillId, importance, minimumLevel, extra = {}) {
  return { skillId, skillName: extra.name || skillId, category: 'PROGRAMMING', importance, minimumLevel, groupKey: null, groupLabel: null, sortOrder: extra.sortOrder ?? 0, ...extra };
}

module.exports = { catalogueDictionary, req };
