import { asyncHandler } from '../utils/asyncHandler.js';
import { setAuthCookie, clearAuthCookie } from '../utils/cookie.js';
import { success } from '../utils/apiResponse.js';
import { authService } from '../services/auth.service.js';

export const authController = {
  register: asyncHandler(async (req, res) => {
    const { user, token } = await authService.register(req.body);
    setAuthCookie(res, token);
    success(res, {
      data: { user },
      message: 'Account created successfully',
      statusCode: 201,
    });
  }),

  login: asyncHandler(async (req, res) => {
    const { user, token } = await authService.login(req.body);
    setAuthCookie(res, token);
    success(res, { data: { user }, message: 'Signed in successfully' });
  }),

  logout: asyncHandler(async (_req, res) => {
    clearAuthCookie(res);
    success(res, authService.logout());
  }),

  me: asyncHandler(async (req, res) => {
    success(res, { data: { user: authService.me(req.user) } });
  }),
};
