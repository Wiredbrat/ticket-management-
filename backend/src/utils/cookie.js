import { env } from '../config/env.js';

export function setAuthCookie(res, token) {
  res.cookie(env.cookieName, token, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    maxAge: env.cookieMaxAgeMs,
    path: '/',
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
  });
}

export function extractToken(req) {
  if (req.cookies?.[env.cookieName]) return req.cookies[env.cookieName];

  const header = req.get('authorization') || '';
  const [scheme, token] = header.split(' ');
  if (/^Bearer$/i.test(scheme) && token) return token;

  return null;
}
