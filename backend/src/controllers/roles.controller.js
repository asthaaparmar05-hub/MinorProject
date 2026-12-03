const rolesService = require('../services/roles.service');
const { sendSuccess } = require('../utils/apiResponse');

async function list(req, res) {
  sendSuccess(res, { data: { roles: await rolesService.listRoles() } });
}

async function getOne(req, res) {
  sendSuccess(res, { data: { role: await rolesService.getRole(req.valid.params.id) } });
}

module.exports = { list, getOne };
