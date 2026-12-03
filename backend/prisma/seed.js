// Repeatable seed for reference data: skills, aliases, prerequisites, roles,
// role requirements, learning resources and projects.
//
//   npm run db:seed
//
// Safe to run many times (upserts by slug). It never deletes skills or roles,
// because student records and analysis snapshots reference them. It DOES
// re-sync each role's requirement list, aliases, resources and project skills
// so the database matches the files in prisma/data.
require('dotenv').config({ quiet: true });
const { PrismaClient } = require('@prisma/client');
const { normalizeTerm } = require('../src/utils/text');

const skills = require('./data/skills');
const roles = require('./data/roles');
const projects = require('./data/projects');
const resources = require('./data/resources');

const CATEGORIES = new Set([
  'PROGRAMMING', 'FRONTEND', 'BACKEND', 'DATABASE', 'DATA_ENGINEERING', 'DATA_ANALYSIS',
  'DATA_SCIENCE', 'MACHINE_LEARNING', 'CLOUD_DEVOPS', 'CS_FUNDAMENTALS', 'TOOLS', 'SOFT_SKILL',
]);
const IMPORTANCE = new Set(['HIGH', 'MEDIUM', 'LOW']);
const DIFFICULTY = new Set(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']);
const RESOURCE_TYPES = new Set(['DOCUMENTATION', 'COURSE', 'TUTORIAL', 'BOOK', 'PRACTICE']);
const NAME_MATCH = new Set(['insensitive', 'case-sensitive', 'none']);

// ---------------------------------------------------------------------------
// Validation: fail loudly before touching the database.
// ---------------------------------------------------------------------------
function validate() {
  const errors = [];
  const slugs = new Set();
  const names = new Set();
  const terms = new Map(); // normalized term -> skill slug

  const claim = (term, slug, label) => {
    const key = normalizeTerm(term);
    if (!key) return errors.push(`${slug}: empty ${label}`);
    const owner = terms.get(key);
    if (owner && owner !== slug) errors.push(`"${term}" (${label} of ${slug}) already belongs to ${owner}`);
    else if (owner === slug) errors.push(`"${term}" is listed twice for ${slug}`);
    terms.set(key, slug);
  };

  for (const s of skills) {
    if (!/^[a-z0-9-]+$/.test(s.slug)) errors.push(`bad slug "${s.slug}"`);
    if (slugs.has(s.slug)) errors.push(`duplicate skill slug ${s.slug}`);
    if (names.has(s.name)) errors.push(`duplicate skill name ${s.name}`);
    if (!CATEGORIES.has(s.category)) errors.push(`${s.slug}: unknown category ${s.category}`);
    if (s.nameMatch && !NAME_MATCH.has(s.nameMatch)) errors.push(`${s.slug}: bad nameMatch ${s.nameMatch}`);
    slugs.add(s.slug);
    names.add(s.name);
  }
  for (const s of skills) {
    if (s.nameMatch !== 'none') claim(s.name, s.slug, 'name');
    for (const a of s.aliases || []) claim(a, s.slug, 'alias');
    for (const a of s.caseSensitiveAliases || []) claim(a, s.slug, 'case-sensitive alias');
    for (const a of s.relatedTerms || []) claim(a, s.slug, 'related term');
    if (s.implies && !slugs.has(s.implies)) errors.push(`${s.slug}: implies unknown skill ${s.implies}`);
    if (s.implies === s.slug) errors.push(`${s.slug}: implies itself`);
    for (const p of s.prerequisites || []) {
      if (!slugs.has(p)) errors.push(`${s.slug}: unknown prerequisite ${p}`);
      if (p === s.slug) errors.push(`${s.slug}: is its own prerequisite`);
    }
  }

  // Prerequisite cycles would make roadmap ordering ambiguous.
  const prereqOf = new Map(skills.map((s) => [s.slug, s.prerequisites || []]));
  const state = new Map();
  const visit = (slug, path) => {
    if (state.get(slug) === 'done') return;
    if (state.get(slug) === 'visiting') return errors.push(`prerequisite cycle: ${[...path, slug].join(' -> ')}`);
    state.set(slug, 'visiting');
    for (const p of prereqOf.get(slug) || []) visit(p, [...path, slug]);
    state.set(slug, 'done');
  };
  for (const s of skills) visit(s.slug, []);

  const roleSlugs = new Set();
  for (const r of roles) {
    if (roleSlugs.has(r.slug)) errors.push(`duplicate role slug ${r.slug}`);
    roleSlugs.add(r.slug);
    const seen = new Set();
    const groups = new Set();
    if (!r.requirements?.length) errors.push(`${r.slug}: no requirements`);
    for (const req of r.requirements || []) {
      if (!IMPORTANCE.has(req.importance)) errors.push(`${r.slug}: bad importance ${req.importance}`);
      if (![1, 2, 3].includes(req.level)) errors.push(`${r.slug}: level must be 1-3, got ${req.level}`);
      const reqSkills = req.group ? req.skills : [req.skill];
      if (req.group) {
        if (groups.has(req.group)) errors.push(`${r.slug}: duplicate group ${req.group}`);
        groups.add(req.group);
        if (!req.label) errors.push(`${r.slug}: group ${req.group} needs a label`);
        if (!Array.isArray(req.skills) || req.skills.length < 2) errors.push(`${r.slug}: group ${req.group} needs 2+ skills`);
      }
      for (const sk of reqSkills || []) {
        if (!slugs.has(sk)) errors.push(`${r.slug}: unknown skill ${sk}`);
        if (seen.has(sk)) errors.push(`${r.slug}: skill ${sk} required twice`);
        seen.add(sk);
      }
    }
  }

  for (const [slug, list] of Object.entries(resources)) {
    if (!slugs.has(slug)) errors.push(`resources: unknown skill ${slug}`);
    for (const res of list) {
      if (!/^https:\/\//.test(res.url)) errors.push(`resources.${slug}: URL must be https: ${res.url}`);
      if (!RESOURCE_TYPES.has(res.type)) errors.push(`resources.${slug}: bad type ${res.type}`);
    }
  }

  const projectSlugs = new Set();
  for (const p of projects) {
    if (projectSlugs.has(p.slug)) errors.push(`duplicate project slug ${p.slug}`);
    projectSlugs.add(p.slug);
    if (!DIFFICULTY.has(p.difficulty)) errors.push(`${p.slug}: bad difficulty ${p.difficulty}`);
    if (p.resourceUrl && !/^https:\/\//.test(p.resourceUrl)) errors.push(`${p.slug}: URL must be https`);
    for (const sk of p.skills) if (!slugs.has(sk)) errors.push(`${p.slug}: unknown skill ${sk}`);
  }

  if (errors.length) {
    console.error('Seed data validation failed:\n - ' + errors.join('\n - '));
    process.exit(1);
  }
}

// ---------------------------------------------------------------------------
// Seeding
// ---------------------------------------------------------------------------
async function seed(prisma) {
  // 1. Skills (without relations first)
  const skillId = new Map();
  for (const s of skills) {
    const data = { name: s.name, category: s.category, learningFocus: s.learningFocus || null, description: s.description || null };
    const row = await prisma.skill.upsert({ where: { slug: s.slug }, update: data, create: { slug: s.slug, ...data } });
    skillId.set(s.slug, row.id);
  }

  // 2. implies links, aliases, prerequisites
  for (const s of skills) {
    const id = skillId.get(s.slug);
    await prisma.skill.update({ where: { id }, data: { impliesSkillId: s.implies ? skillId.get(s.implies) : null } });

    const wanted = [];
    if (s.nameMatch !== 'none') {
      wanted.push({ alias: s.name, kind: 'ALIAS', caseSensitive: s.nameMatch === 'case-sensitive' });
    }
    for (const a of s.aliases || []) wanted.push({ alias: a, kind: 'ALIAS', caseSensitive: false });
    for (const a of s.caseSensitiveAliases || []) wanted.push({ alias: a, kind: 'ALIAS', caseSensitive: true });
    for (const a of s.relatedTerms || []) wanted.push({ alias: a, kind: 'RELATED_TERM', caseSensitive: false });

    await prisma.skillAlias.deleteMany({ where: { skillId: id } });
    await prisma.skillAlias.createMany({
      data: wanted.map((w) => ({ ...w, skillId: id, normalizedAlias: normalizeTerm(w.alias) })),
    });

    await prisma.skillPrerequisite.deleteMany({ where: { skillId: id } });
    if (s.prerequisites?.length) {
      await prisma.skillPrerequisite.createMany({
        data: s.prerequisites.map((p) => ({ skillId: id, prerequisiteId: skillId.get(p) })),
      });
    }
  }

  // 3. Learning resources (re-synced per skill)
  for (const s of skills) {
    const id = skillId.get(s.slug);
    await prisma.learningResource.deleteMany({ where: { skillId: id } });
    const list = resources[s.slug] || [];
    if (list.length) {
      await prisma.learningResource.createMany({
        data: list.map((r, i) => ({ ...r, skillId: id, sortOrder: i })),
      });
    }
  }

  // 4. Roles and requirements
  for (const r of roles) {
    const data = {
      name: r.name, description: r.description, category: r.category,
      sourceNotes: r.sourceNotes, lastReviewedAt: new Date(r.lastReviewedAt),
    };
    const role = await prisma.careerRole.upsert({ where: { slug: r.slug }, update: data, create: { slug: r.slug, ...data } });
    const rows = [];
    let order = 0;
    for (const req of r.requirements) {
      const list = req.group ? req.skills : [req.skill];
      for (const sk of list) {
        rows.push({
          roleId: role.id, skillId: skillId.get(sk), importance: req.importance, minimumLevel: req.level,
          groupKey: req.group || null, groupLabel: req.label || null, sortOrder: order++,
        });
      }
    }
    await prisma.$transaction([
      prisma.roleSkill.deleteMany({ where: { roleId: role.id } }),
      prisma.roleSkill.createMany({ data: rows }),
    ]);
  }

  // 5. Projects
  for (const p of projects) {
    const data = {
      title: p.title, description: p.description, difficulty: p.difficulty,
      prerequisites: p.prerequisites || [], steps: p.steps || [],
      resourceTitle: p.resourceTitle || null, resourceUrl: p.resourceUrl || null, sourceNote: p.sourceNote || null,
    };
    const project = await prisma.project.upsert({ where: { slug: p.slug }, update: data, create: { slug: p.slug, ...data } });
    await prisma.$transaction([
      prisma.projectSkill.deleteMany({ where: { projectId: project.id } }),
      prisma.projectSkill.createMany({ data: p.skills.map((sk) => ({ projectId: project.id, skillId: skillId.get(sk) })) }),
    ]);
  }
}

async function main() {
  validate();
  const prisma = new PrismaClient();
  try {
    const started = Date.now();
    await seed(prisma);
    const [skillCount, aliasCount, roleCount, reqCount, resourceCount, projectCount] = await Promise.all([
      prisma.skill.count(), prisma.skillAlias.count(), prisma.careerRole.count(),
      prisma.roleSkill.count(), prisma.learningResource.count(), prisma.project.count(),
    ]);
    console.log(
      `Seed complete in ${Date.now() - started} ms: ${skillCount} skills, ${aliasCount} aliases/terms, ` +
      `${roleCount} roles, ${reqCount} role requirements, ${resourceCount} resources, ${projectCount} projects.`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { validate };
