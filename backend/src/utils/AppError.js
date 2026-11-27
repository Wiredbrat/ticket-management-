export class AppError extends Error {
  constructor(message, statusCode = 500, details = undefined) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace?.(this, AppError);
  }
}

export const badRequest = (message = 'Invalid request', details) =>
  new AppError(message, 400, details);
export const unauthorized = (message = 'Authentication required') =>
  new AppError(message, 401);
export const forbidden = (message = 'You do not have permission to perform this action') =>
  new AppError(message, 403);
export const notFound = (message = 'Resource not found') => new AppError(message, 404);
export const conflict = (message = 'Resource already exists') => new AppError(message, 409);
