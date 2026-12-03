const authService = require('../services/auth.service');
const { setAuthCookie, clearAuthCookie } = require('../middleware/auth.middleware');
const { sendSuccess } = require('../utils/apiResponse');

async function register(req, res) {
  const user = await authService.register(req.valid.body);
  setAuthCookie(res, user.id);
  sendSuccess(res, { status: 201, message: 'Account created.', data: { user } });
}

async function login(req, res) {
  const user = await authService.login(req.valid.body);
  setAuthCookie(res, user.id);
  sendSuccess(res, { message: 'Logged in.', data: { user } });
}

function logout(req, res) {
  clearAuthCookie(res);
  sendSuccess(res, { message: 'Logged out.' });
}

function me(req, res) {
  sendSuccess(res, { data: { user: req.user } });
}

async function deleteAccount(req, res) {
  await authService.deleteAccount(req.user.id, req.valid.body.password);
  clearAuthCookie(res);
  sendSuccess(res, { message: 'Your account and all associated data have been deleted.' });
}

module.exports = { register, login, logout, me, deleteAccount };
