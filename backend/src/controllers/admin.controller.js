import { asyncHandler } from '../utils/asyncHandler.js';
import { success } from '../utils/apiResponse.js';
import { ticketService } from '../services/ticket.service.js';
import { userService } from '../services/user.service.js';

export const adminController = {
  listTickets: asyncHandler(async (req, res) => {
    success(res, { data: await ticketService.listAllTickets(req.query) });
  }),

  getTicket: asyncHandler(async (req, res) => {
    success(res, { data: { ticket: await ticketService.getAnyTicket(req.params.ticketId) } });
  }),

  updateStatus: asyncHandler(async (req, res) => {
    const ticket = await ticketService.updateStatus(
      req.params.ticketId,
      req.user,
      req.body.status,
    );
    success(res, { data: { ticket }, message: 'Ticket status updated' });
  }),

  updatePriority: asyncHandler(async (req, res) => {
    const ticket = await ticketService.updatePriority(
      req.params.ticketId,
      req.user,
      req.body.priority,
    );
    success(res, { data: { ticket }, message: 'Ticket priority updated' });
  }),

  assign: asyncHandler(async (req, res) => {
    const ticket = await ticketService.assign(
      req.params.ticketId,
      req.user,
      req.body.assigneeId,
    );
    success(res, { data: { ticket }, message: 'Ticket assignment updated' });
  }),

  listAdmins: asyncHandler(async (_req, res) => {
    success(res, { data: { admins: await userService.listAdmins() } });
  }),
};
