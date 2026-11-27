import { asyncHandler } from '../utils/asyncHandler.js';
import { success } from '../utils/apiResponse.js';
import { activityService } from '../services/activity.service.js';

export const activityController = {
  list: asyncHandler(async (req, res) => {
    const activities = await activityService.listForTicket(req.params.ticketId, req.user);
    success(res, { data: { activities } });
  }),
};
