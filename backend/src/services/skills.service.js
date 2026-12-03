// Student skill profile: confirmed skills with self-assessed proficiency,
// plus pending resume detections awaiting review.
const prisma = require('../config/database');
const { badRequest, notFound } = require('../utils/apiResponse');
const { getDictionary, resolveSkill } = require('./skillNormalization.service');

const skillSelect = { id: true, name: true, slug: true, category: true };

function format(row) {
  return {
    skillId: row.skillId,
    name: row.skill.name,
    slug: row.skill.slug,
    category: row.skill.category,
    proficiency: row.proficiency,
    origin: row.origin,
    status: row.status,
    confidence: row.confidence,
    evidence: row.evidence,
    confirmedAt: row.confirmedAt,
    updatedAt: row.updatedAt,
  };
}

async function getStudentSkills(userId) {
  const rows = await prisma.studentSkill.findMany({
    where: { userId },
    include: { skill: { select: skillSelect } },
    orderBy: [{ skill: { category: 'asc' } }, { skill: { name: 'asc' } }],
  });
  const all = rows.map(format);
  return {
    confirmed: all.filter((s) => s.status === 'CONFIRMED'),
    pending: all.filter((s) => s.status === 'PENDING').sort((a, b) => (b.confidence ?? 0) - (a.confidence ?? 0)),
    rejected: all.filter((s) => s.status === 'REJECTED'),
  };
}

/**
 * Bulk confirm / reject / set proficiency.
 * updates: [{ skillId, status: 'CONFIRMED', proficiency: 0..3 } | { skillId, status: 'REJECTED' }]
 * Skills not yet in the profile are added as MANUAL entries.
 */
async function updateStudentSkills(userId, updates) {
  const ids = [...new Set(updates.map((u) => u.skillId))];
  if (ids.length !== updates.length) throw badRequest('Each skill can only appear once per request.');
  const found = await prisma.skill.count({ where: { id: { in: ids } } });
  if (found !== ids.length) throw badRequest('One or more skills do not exist in the catalogue.');

  const now = new Date();
  await prisma.$transaction(
    updates.map((u) => {
      const confirmed = u.status === 'CONFIRMED';
      const data = {
        status: u.status,
        proficiency: confirmed ? u.proficiency : null,
        confirmedAt: confirmed ? now : null,
      };
      return prisma.studentSkill.upsert({
        where: { userId_skillId: { userId, skillId: u.skillId } },
        create: { userId, skillId: u.skillId, origin: 'MANUAL', ...data },
        update: data,
      });
    }),
  );
  return getStudentSkills(userId);
}

async function removeStudentSkill(userId, skillId) {
  const { count } = await prisma.studentSkill.deleteMany({ where: { userId, skillId } });
  if (!count) throw notFound('This skill is not in your profile.');
  return getStudentSkills(userId);
}

async function getCatalogue() {
  const skills = await prisma.skill.findMany({
    select: { ...skillSelect, aliases: { where: { kind: 'ALIAS' }, select: { alias: true } } },
    orderBy: [{ category: 'asc' }, { name: 'asc' }],
  });
  return skills.map(({ aliases, ...s }) => ({ ...s, aliases: aliases.map((a) => a.alias).filter((a) => a !== s.name) }));
}

/** Normalisation demo/helper: "JS" -> JavaScript; unknown terms -> null. */
async function normalizeTerms(terms) {
  const dictionary = await getDictionary();
  return terms.map((term) => {
    const skill = resolveSkill(term, dictionary);
    return { term, skill: skill ? { id: skill.id, name: skill.name, slug: skill.slug, category: skill.category } : null };
  });
}

module.exports = { getStudentSkills, updateStudentSkills, removeStudentSkill, getCatalogue, normalizeTerms };
