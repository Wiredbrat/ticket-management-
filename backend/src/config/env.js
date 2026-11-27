import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';
const isTest = nodeEnv === 'test';

if (isProduction && !process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI is required in production');
}
if (isProduction && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is required in production');
}

const jwtSecret =
  process.env.JWT_SECRET || (isTest ? 'test-jwt-secret' : 'dev-only-jwt-secret-change-me');

export const env = {
  nodeEnv,
  isProduction,
  isTest,
  port: Number(process.env.PORT) || 4000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/helpdesk',
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  clientOrigins: (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  cookieName: 'token',
  cookieSecret: process.env.COOKIE_SECRET || jwtSecret,
  cookieSecure:
    process.env.COOKIE_SECURE === 'true' ||
    (process.env.COOKIE_SECURE !== 'false' && isProduction),
  cookieSameSite: isProduction ? 'none' : 'lax',
  cookieMaxAgeMs: 7 * 24 * 60 * 60 * 1000,
  resend: {
    apiKey: process.env.RESEND_API_KEY || '',
    from: process.env.EMAIL_FROM || '',
  },
};

export const isEmailConfigured = Boolean(
  !isTest && env.resend.apiKey && env.resend.from,
);
