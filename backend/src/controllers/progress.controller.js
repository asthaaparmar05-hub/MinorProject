const progressService = require('../services/progress.service');
const { sendSuccess } = require('../utils/apiResponse');

async function summary(req, res) {
  sendSuccess(res, { data: await progressService.getProgress(req.user.id) });
}

module.exports = { summary };
