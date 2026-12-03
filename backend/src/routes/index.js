const { Router } = require('express');
const prisma = require('../config/database');

const router = Router();

router.get('/health', async (req, res) => {
  try {
    const [row] = await prisma.$queryRaw`SELECT pg_encoding_to_char(encoding) AS encoding FROM pg_database WHERE datname = current_database()`;
    res.json({
      success: true,
      message: 'NoCapSkills API is running',
      data: { database: 'connected', databaseEncoding: row.encoding, uptimeSeconds: Math.round(process.uptime()) },
    });
  } catch {
    res.status(503).json({ success: false, message: 'NoCapSkills API is running but the database is unreachable', errors: [] });
  }
});

router.use('/auth', require('./auth.routes'));
router.use('/profile', require('./profile.routes'));
router.use('/resume', require('./resume.routes'));
router.use('/skills', require('./skills.routes'));
router.use('/roles', require('./roles.routes'));
router.use('/analysis', require('./analysis.routes'));
router.use('/roadmap', require('./roadmap.routes'));
router.use('/projects', require('./projects.routes'));
router.use('/progress', require('./progress.routes'));

module.exports = router;
