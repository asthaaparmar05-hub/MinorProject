const { Router } = require('express');
const c = require('../controllers/roles.controller');
const validate = require('../middleware/validate.middleware');
const { idParams } = require('../validators/analysis.validator');

// Public: roles are reference data with no personal information.
const router = Router();
router.get('/', c.list);
router.get('/:id', validate({ params: idParams }), c.getOne);

module.exports = router;
