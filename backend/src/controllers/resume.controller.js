const resumeService = require('../services/resume.service');
const { sendSuccess } = require('../utils/apiResponse');

async function upload(req, res) {
  const result = await resumeService.processUpload(req.user.id, req.file);
  const { detected, newSuggestions } = result.summary;
  const message = detected
    ? `Resume processed: ${detected} skill${detected === 1 ? '' : 's'} detected, ${newSuggestions} new to review.`
    : 'Resume processed, but no known skills were found. You can add skills manually.';
  sendSuccess(res, { status: 201, message, data: result });
}

async function list(req, res) {
  sendSuccess(res, { data: { resumes: await resumeService.listResumes(req.user.id) } });
}

async function getOne(req, res) {
  sendSuccess(res, { data: { resume: await resumeService.getResume(req.user.id, req.valid.params.id) } });
}

async function getText(req, res) {
  sendSuccess(res, { data: await resumeService.getResumeText(req.user.id, req.valid.params.id) });
}

module.exports = { upload, list, getOne, getText };
