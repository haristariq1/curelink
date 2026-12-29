import { AppError } from '../utils/AppError.js';

function parse(schema, data) {
  const result = schema.safeParse(data ?? {});
  if (result.success) return result.data;
  const { path, message } = result.error.issues[0];
  throw new AppError(400, path.length ? `${path.join('.')} ${message}` : message);
}

// Unknown fields are dropped, so nobody can send extras such as { role: "admin" }.
export const validateBody = (schema) => (req, res, next) => {
  req.body = parse(schema, req.body);
  next();
};

// Express makes req.query read-only, so the checked values go in req.filters.
export const validateQuery = (schema) => (req, res, next) => {
  req.filters = parse(schema, req.query);
  next();
};
