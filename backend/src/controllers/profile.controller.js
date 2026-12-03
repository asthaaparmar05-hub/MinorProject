const profileService = require('../services/profile.service');
const { sendSuccess } = require('../utils/apiResponse');

async function getProfile(req, res) {
  const profile = await profileService.getProfile(req.user.id);
  sendSuccess(res, {
    message: profile ? 'Profile loaded.' : 'No profile yet.',
    data: { user: req.user, profile, completeness: profileService.completeness(profile) },
  });
}

async function createProfile(req, res) {
  const profile = await profileService.createProfile(req.user.id, req.valid.body);
  sendSuccess(res, { status: 201, message: 'Profile created.', data: { profile, completeness: profileService.completeness(profile) } });
}

async function updateProfile(req, res) {
  const profile = await profileService.upsertProfile(req.user.id, req.valid.body);
  sendSuccess(res, { message: 'Profile saved.', data: { profile, completeness: profileService.completeness(profile) } });
}

module.exports = { getProfile, createProfile, updateProfile };
