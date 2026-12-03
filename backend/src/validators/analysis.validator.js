// Schemas for skills, analysis, roadmap and shared id params.
const { z } = require('zod');

const idParams = z.object({ id: z.uuid('Invalid id') });
const skillIdParams = z.object({ skillId: z.uuid('Invalid skill id') });

const skillUpdate = z.discriminatedUnion('status', [
  z.object({ skillId: z.uuid(), status: z.literal('CONFIRMED'), proficiency: z.number().int().min(0).max(3) }),
  z.object({ skillId: z.uuid(), status: z.literal('REJECTED') }),
]);
const updateSkillsSchema = z.object({ updates: z.array(skillUpdate).min(1).max(150) });

const normalizeQuery = z.object({
  term: z.union([z.string().trim().min(1).max(80), z.array(z.string().trim().min(1).max(80)).max(30)]),
});

const createAnalysisSchema = z.object({ targetRoleId: z.uuid().optional() });
const gapsQuery = z.object({ roleId: z.uuid().optional() });

const generateRoadmapSchema = z.object({ analysisId: z.uuid('Invalid analysis id') });
const taskStatusSchema = z.object({ status: z.enum(['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED']) });
const projectsQuery = z.object({ roadmapId: z.uuid().optional() });

module.exports = {
  idParams, skillIdParams, updateSkillsSchema, normalizeQuery, createAnalysisSchema, gapsQuery,
  generateRoadmapSchema, taskStatusSchema, projectsQuery,
};
