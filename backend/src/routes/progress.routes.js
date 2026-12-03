const { Router } = require('express');
const c = require('../controllers/progress.controller');
const { requireAuth } = require('../middleware/auth.middleware');

const router = Router();
router.get('/', requireAuth, c.summary);

module.exports = router;
