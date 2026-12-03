const analysisService = require('../services/analysis.service');
const { sendSuccess } = require('../utils/apiResponse');

async function create(req, res) {
  const analysis = await analysisService.createAnalysis(req.user.id, req.valid.body);
  sendSuccess(res, { status: 201, message: 'Analysis completed.', data: { analysis } });
}

async function latest(req, res) {
  const analysis = await analysisService.getLatest(req.user.id);
  sendSuccess(res, { message: analysis ? 'Latest analysis.' : 'No analyses yet.', data: { analysis } });
}

async function history(req, res) {
  sendSuccess(res, { data: { analyses: await analysisService.getHistory(req.user.id) } });
}

async function getOne(req, res) {
  const analysis = await analysisService.getAnalysis(req.user.id, req.valid.params.id, { roleId: req.valid.query.roleId });
  sendSuccess(res, { data: { analysis } });
}

async function gaps(req, res) {
  sendSuccess(res, { data: await analysisService.getGaps(req.user.id, req.valid.params.id, req.valid.query.roleId) });
}

async function matches(req, res) {
  sendSuccess(res, { data: { matches: await analysisService.getMatches(req.user.id, req.valid.params.id) } });
}

module.exports = { create, latest, history, getOne, gaps, matches };
