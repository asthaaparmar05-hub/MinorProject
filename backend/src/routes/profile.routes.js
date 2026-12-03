const { Router } = require('express');
const c = require('../controllers/profile.controller');
const validate = require('../middleware/validate.middleware');
const { requireAuth } = require('../middleware/auth.middleware');
const { profileSchema } = require('../validators/profile.validator');

const router = Router();
router.use(requireAuth);
router.get('/', c.getProfile);
router.post('/', validate({ body: profileSchema }), c.createProfile);
router.put('/', validate({ body: profileSchema }), c.updateProfile);

module.exports = router;
