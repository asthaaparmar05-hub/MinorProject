const roadmapService = require('../services/roadmap.service');
const { sendSuccess } = require('../utils/apiResponse');

async function recommended(req, res) {
  const data = await roadmapService.getRecommendedProjects(req.user.id, req.valid.query);
  sendSuccess(res, {
    message: data.projects.length ? 'Recommended projects.' : 'Run an analysis to get project recommendations.',
    data,
  });
}

module.exports = { recommended };
