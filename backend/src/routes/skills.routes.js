const { Router } = require('express');
const c = require('../controllers/skills.controller');
const validate = require('../middleware/validate.middleware');
const { requireAuth } = require('../middleware/auth.middleware');
const { updateSkillsSchema, skillIdParams, normalizeQuery } = require('../validators/analysis.validator');

const router = Router();
// Public reference data.
router.get('/catalogue', c.catalogue);
router.get('/normalize', validate({ query: normalizeQuery }), c.normalize); // ?term=JS&term=ReactJS
// Student-specific.
router.use(requireAuth);
router.get('/', c.getMine);
router.put('/', validate({ body: updateSkillsSchema }), c.update);
router.delete('/:skillId', validate({ params: skillIdParams }), c.remove);

module.exports = router;
