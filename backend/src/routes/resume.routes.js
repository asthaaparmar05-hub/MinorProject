const { Router } = require('express');
const c = require('../controllers/resume.controller');
const validate = require('../middleware/validate.middleware');
const { requireAuth } = require('../middleware/auth.middleware');
const { uploadResume } = require('../middleware/upload.middleware');
const { uploadLimiter } = require('../middleware/rateLimit.middleware');
const { idParams } = require('../validators/analysis.validator');

const router = Router();
router.use(requireAuth);
router.post('/upload', uploadLimiter, uploadResume, c.upload);
router.get('/', c.list);
router.get('/:id', validate({ params: idParams }), c.getOne);
router.get('/:id/text', validate({ params: idParams }), c.getText);

module.exports = router;
