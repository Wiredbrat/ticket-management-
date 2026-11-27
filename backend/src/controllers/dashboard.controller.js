import { asyncHandler } from '../utils/asyncHandler.js';
import { success } from '../utils/apiResponse.js';
import { dashboardService } from '../services/dashboard.service.js';

export const dashboardController = {
  admin: asyncHandler(async (_req, res) => {
    success(res, { data: await dashboardService.getAdminDashboard() });
  }),

  user: asyncHandler(async (req, res) => {
    success(res, { data: await dashboardService.getUserDashboard(req.user) });
  }),
};
