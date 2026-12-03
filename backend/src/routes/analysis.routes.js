const { Router } = require('express');
const c = require('../controllers/analysis.controller');
const validate = require('../middleware/validate.middleware');
const { requireAuth } = require('../middleware/auth.middleware');
const { idParams, createAnalysisSchema, gapsQuery } = require('../validators/analysis.validator');

const router = Router();
router.use(requireAuth);
router.post('/', validate({ body: createAnalysisSchema }), c.create);
router.get('/latest', c.latest);
router.get('/history', c.history);
router.get('/:id', validate({ params: idParams, query: gapsQuery }), c.getOne);
router.get('/:id/gaps', validate({ params: idParams, query: gapsQuery }), c.gaps);
router.get('/:id/matches', validate({ params: idParams }), c.matches);

module.exports = router;
