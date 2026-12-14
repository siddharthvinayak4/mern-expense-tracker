const { Error } = require('express');

// Centralized error handler — catches validation, cast errors (invalid ObjectId), duplicate keys,
// and generic failures. Returns a consistent JSON shape.
function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  const isMongooseError = err.name === 'ValidationError' || err.name === 'CastError';

  if (isMongooseError && err.errors) {
    // Mongoose validation / cast errors → 400 with field details
    return res.status(400).json({
      success: false,
      message: 'Request validation failed',
      errors: err.errors.map((e) => ({ path: e.path, message: e.message })),
    });
  }

  if (err.name === 'CastError') {
    // Invalid ObjectId passed to mongoose model fields → 400
    return res.status(400).json({
      success: false,
      message: 'Invalid object identifier provided',
      errors: [{ path: '/expenses/:id', message: 'Expected valid MongoDB ObjectId' }],
    });
  }

  if (res.statusCode >= 400 && res.locals?.statusMessage) {
    // Already handled above; fallback
  }

  res.status(statusCode).json({
    success: false,
    message: message,
    errors: err.errors ? err.errors : [],
  });

  // Do NOT call next() so the error isn't re-thrown upstream
}

module.exports = errorHandler;
