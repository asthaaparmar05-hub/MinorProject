const { Router } = require('express');
const c = require('../controllers/roadmap.controller');
const validate = require('../middleware/validate.middleware');
const { requireAuth } = require('../middleware/auth.middleware');
const { idParams, generateRoadmapSchema, taskStatusSchema } = require('../validators/analysis.validator');

const router = Router();
router.use(requireAuth);
router.post('/generate', validate({ body: generateRoadmapSchema }), c.generate);
router.get('/', c.list);
router.patch('/tasks/:id', validate({ params: idParams, body: taskStatusSchema }), c.updateTask);
router.get('/:id', validate({ params: idParams }), c.getOne);

module.exports = router;
