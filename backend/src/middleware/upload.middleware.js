// PDF upload handling. Files are kept in memory only (never written to disk),
// so there are no temporary files to clean up. The PDF signature is checked
// again in the resume service; the extension/MIME check here is only a first filter.
const multer = require('multer');
const env = require('../config/env');
const { badRequest } = require('../utils/apiResponse');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.MAX_UPLOAD_MB * 1024 * 1024, files: 1, fields: 5 },
  fileFilter(req, file, cb) {
    const looksLikePdf = file.mimetype === 'application/pdf' || /\.pdf$/i.test(file.originalname);
    if (!looksLikePdf) return cb(badRequest('Only PDF files are accepted.'));
    cb(null, true);
  },
});

const uploadResume = upload.single('resume');

module.exports = { uploadResume };
