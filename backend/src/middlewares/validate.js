import { badRequest } from '../utils/AppError.js';

/**
 * Validates a request segment with Zod. Unknown keys are stripped by the
 * schemas, which prevents mass assignment through extra request fields.
 */
export function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || source,
        message: issue.message,
      }));
      return next(badRequest('Validation failed', details));
    }
    req[source] = result.data;
    return next();
  };
}
