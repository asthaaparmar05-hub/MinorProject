const { Router } = require('express');
const c = require('../controllers/projects.controller');
const validate = require('../middleware/validate.middleware');
const { requireAuth } = require('../middleware/auth.middleware');
const { projectsQuery } = require('../validators/analysis.validator');

const router = Router();
router.get('/recommended', requireAuth, validate({ query: projectsQuery }), c.recommended);

module.exports = router;
