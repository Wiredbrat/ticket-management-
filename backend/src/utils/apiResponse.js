/**
 * Consistent response envelope shared by every endpoint. The React frontend's
 * normalizers read from `data`, so that shape must remain stable.
 */
export function success(res, { data = {}, message, statusCode = 200 } = {}) {
  const body = { success: true, data };
  if (message) body.message = message;
  return res.status(statusCode).json(body);
}

export function failure(res, { message, statusCode = 500, code, details } = {}) {
  const body = { success: false, message };
  if (code) body.code = code;
  if (details) body.details = details;
  return res.status(statusCode).json(body);
}
