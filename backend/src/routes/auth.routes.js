const { Router } = require('express');
const c = require('../controllers/auth.controller');
const validate = require('../middleware/validate.middleware');
const { requireAuth } = require('../middleware/auth.middleware');
const { authLimiter } = require('../middleware/rateLimit.middleware');
const { registerSchema, loginSchema, deleteAccountSchema } = require('../validators/auth.validator');

const router = Router();
router.post('/register', authLimiter, validate({ body: registerSchema }), c.register);
router.post('/login', authLimiter, validate({ body: loginSchema }), c.login);
router.post('/logout', c.logout);
router.get('/me', requireAuth, c.me);
router.delete('/account', requireAuth, authLimiter, validate({ body: deleteAccountSchema }), c.deleteAccount);

// Google sign-in (browser navigations, not fetch calls: they answer with redirects).
router.get('/google', c.googleStart);
router.get('/google/callback', c.googleCallback);

module.exports = router;
