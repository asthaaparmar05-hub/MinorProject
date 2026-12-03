// Central error handling: every error leaves the API in the same envelope,
// and unexpected errors never expose stack traces or internal details.
const multer = require('multer');
const { Prisma } = require('@prisma/client');
const env = require('../config/env');
const { ApiError } = require('../utils/apiResponse');

function notFoundHandler(req, res) {
  res.status(404).json({ success: false, message: `No endpoint ${req.method} ${req.path}`, errors: [] });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let status = 500;
  let message = 'Something went wrong on our side. Please try again.';
  let errors = [];

  if (err instanceof ApiError) {
    ({ status, message, errors } = err);
  } else if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      status = 413;
      message = `The file is too large. The maximum size is ${env.MAX_UPLOAD_MB} MB.`;
    } else {
      status = 400;
      message = err.code === 'LIMIT_UNEXPECTED_FILE'
        ? 'Upload the PDF in a form field named "resume".'
        : 'The upload could not be processed.';
    }
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      status = 409;
      message = 'This record already exists.';
    } else if (err.code === 'P2025') {
      status = 404;
      message = 'Resource not found.';
    }
  } else if (err?.type === 'entity.parse.failed') {
    status = 400;
    message = 'The request body is not valid JSON.';
  } else if (err?.type === 'entity.too.large') {
    status = 413;
    message = 'The request body is too large.';
  }

  if (status >= 500) {
    // Log the error itself, never request bodies (they can contain passwords or resume text).
    console.error(`[error] ${req.method} ${req.originalUrl}`, err);
  }

  res.status(status).json({ success: false, message, errors });
}

module.exports = { notFoundHandler, errorHandler };
