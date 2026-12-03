const skillsService = require('../services/skills.service');
const { sendSuccess } = require('../utils/apiResponse');

async function getMine(req, res) {
  sendSuccess(res, { data: await skillsService.getStudentSkills(req.user.id) });
}

async function update(req, res) {
  const data = await skillsService.updateStudentSkills(req.user.id, req.valid.body.updates);
  sendSuccess(res, { message: 'Skills updated.', data });
}

async function remove(req, res) {
  const data = await skillsService.removeStudentSkill(req.user.id, req.valid.params.skillId);
  sendSuccess(res, { message: 'Skill removed from your profile.', data });
}

async function catalogue(req, res) {
  sendSuccess(res, { data: { skills: await skillsService.getCatalogue() } });
}

async function normalize(req, res) {
  const { term } = req.valid.query;
  const terms = Array.isArray(term) ? term : [term];
  sendSuccess(res, { data: { results: await skillsService.normalizeTerms(terms) } });
}

module.exports = { getMine, update, remove, catalogue, normalize };
