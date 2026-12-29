import { AppError, isDuplicateKeyError } from '../utils/AppError.js';

export function notFound(req, res, next) {
  next(new AppError(404, 'Not found.'));
}

function describeError(error) {
  if (error instanceof AppError) return error;
  if (error.name === 'CastError') return new AppError(404, 'Not found.');
  if (error.type === 'entity.parse.failed') return new AppError(400, 'The request is not valid JSON.');
  if (error.type === 'entity.too.large') return new AppError(413, 'The request is too large.');
  if (isDuplicateKeyError(error)) {
    const field = Object.keys(error.keyPattern ?? {})[0] ?? 'value';
    return new AppError(409, `That ${field} is already in use.`);
  }
  return null;
}

// Express needs all four parameters to recognise an error handler.
// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, next) {
  const known = describeError(error);
  if (!known) console.error(error);
  res.status(known?.status ?? 500).json({
    message: known?.message ?? 'Something went wrong on our side. Please try again.',
  });
}
