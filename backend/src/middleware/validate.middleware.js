// Validates req.body / req.params / req.query against Zod schemas.
// Parsed (and coerced) values are placed on req.valid; Express 5 makes
// req.query read-only, so we never write back to the request object.
const { badRequest } = require('../utils/apiResponse');

function validate(schemas) {
  return (req, res, next) => {
    req.valid = {};
    const errors = [];
    for (const key of ['params', 'query', 'body']) {
      if (!schemas[key]) continue;
      const result = schemas[key].safeParse(req[key] ?? {});
      if (result.success) {
        req.valid[key] = result.data;
      } else {
        for (const issue of result.error.issues) {
          errors.push({ field: issue.path.join('.') || key, message: issue.message });
        }
      }
    }
    if (errors.length) throw badRequest('Please check the highlighted fields.', errors);
    next();
  };
}

module.exports = validate;
