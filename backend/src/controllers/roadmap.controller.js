const roadmapService = require('../services/roadmap.service');
const { sendSuccess } = require('../utils/apiResponse');

async function generate(req, res) {
  const { roadmap, created } = await roadmapService.generateRoadmap(req.user.id, req.valid.body.analysisId);
  sendSuccess(res, {
    status: created ? 201 : 200,
    message: created ? 'Roadmap generated.' : 'A roadmap already exists for this analysis.',
    data: { roadmap, created },
  });
}

async function list(req, res) {
  sendSuccess(res, { data: { roadmaps: await roadmapService.listRoadmaps(req.user.id) } });
}

async function getOne(req, res) {
  sendSuccess(res, { data: { roadmap: await roadmapService.getRoadmap(req.user.id, req.valid.params.id) } });
}

async function updateTask(req, res) {
  const roadmap = await roadmapService.updateTaskStatus(req.user.id, req.valid.params.id, req.valid.body.status);
  sendSuccess(res, { message: 'Task updated.', data: { roadmap } });
}

module.exports = { generate, list, getOne, updateTask };
