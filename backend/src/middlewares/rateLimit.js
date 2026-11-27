import rateLimit from 'express-rate-limit';

import { env } from '../config/env.js';

const skipLimit = env.isTest;

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: skipLimit ? 10_000 : 25,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  message: { success: false, message: 'Too many authentication attempts. Try again later.' },
});

export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: skipLimit ? 10_000 : 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please slow down.' },
});
