import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';
import { ROLES } from '../config/constants/roles.js';
import { User } from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { extractToken } from '../utils/cookie.js';
import { forbidden, unauthorized } from '../utils/AppError.js';

function decodeToken(token) {
  try {
    return jwt.verify(token, env.jwtSecret);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw unauthorized('Session expired. Please sign in again.');
    }
    throw unauthorized('Invalid authentication token');
  }
}

export const authenticate = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) throw unauthorized('Authentication required');

  const payload = decodeToken(token);
  const user = await User.findById(payload.sub).select('-password');
  if (!user) throw unauthorized('Account no longer exists');

  req.user = user;
  req.tokenPayload = payload;
  next();
});

export const authorize =
  (...roles) =>
  (req, _res, next) => {
    if (!req.user) return next(unauthorized('Authentication required'));
    if (!roles.includes(req.user.role)) return next(forbidden());
    return next();
  };

export const requireAdmin = authorize(ROLES.ADMIN);
