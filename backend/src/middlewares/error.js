import mongoose from 'mongoose';

import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { failure } from '../utils/apiResponse.js';
import { logger } from '../utils/logger.js';

export function notFoundHandler(req, _res, next) {
  next(new AppError(`Route ${req.method} ${req.originalUrl} does not exist`, 404));
}

function handleMongooseError(error) {
  if (error instanceof mongoose.Error.CastError) {
    return new AppError(`Invalid ${error.path}`, 400);
  }
  if (error instanceof mongoose.Error.ValidationError) {
    const details = Object.entries(error.errors).map(([field, issue]) => ({
      field,
      message: issue.message,
    }));
    return new AppError('Validation failed', 400, details);
  }
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || { email: 1 })[0];
    return new AppError(`${field} is already in use`, 409);
  }
  return null;
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(error, _req, res, _next) {
  let normalized = error;

  if (error?.name === 'CorsError' || /not allowed by CORS/i.test(error?.message || '')) {
    normalized = new AppError('Origin not allowed by CORS', 403);
  } else {
    normalized = handleMongooseError(error) || error;
  }

  const statusCode = normalized instanceof AppError ? normalized.statusCode : 500;
  const isOperational = normalized instanceof AppError && normalized.isOperational;

  if (!isOperational) {
    logger.error('Unhandled error', error);
  }

  const message =
    statusCode >= 500 && env.isProduction
      ? 'Something went wrong. Please try again later.'
      : normalized.message || 'Something went wrong';

  return failure(res, {
    message,
    statusCode,
    code: normalized.code,
    details: env.isProduction && statusCode >= 500 ? undefined : normalized.details,
  });
}
