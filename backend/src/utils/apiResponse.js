// Consistent response envelope for every endpoint.
//   success: { success: true,  message, data }
//   error:   { success: false, message, errors: [{ field?, message }] }

function sendSuccess(res, { status = 200, message = 'OK', data = null } = {}) {
  return res.status(status).json({ success: true, message, data });
}

class ApiError extends Error {
  constructor(status, message, errors = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

const badRequest = (message, errors) => new ApiError(400, message, errors);
const unauthorized = (message = 'Please log in to continue.') => new ApiError(401, message);
const forbidden = (message = 'You do not have access to this resource.') => new ApiError(403, message);
const notFound = (message = 'Resource not found.') => new ApiError(404, message);
const conflict = (message, errors) => new ApiError(409, message, errors);
const unprocessable = (message, errors) => new ApiError(422, message, errors);

module.exports = { sendSuccess, ApiError, badRequest, unauthorized, forbidden, notFound, conflict, unprocessable };
