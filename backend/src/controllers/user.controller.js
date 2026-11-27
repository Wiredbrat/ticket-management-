import { asyncHandler } from '../utils/asyncHandler.js';
import { success } from '../utils/apiResponse.js';
import { userService } from '../services/user.service.js';

export const userController = {
  me: asyncHandler(async (req, res) => {
    success(res, { data: { user: userService.me(req.user) } });
  }),
};
