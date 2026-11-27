import { asyncHandler } from '../utils/asyncHandler.js';
import { success } from '../utils/apiResponse.js';
import { ticketService } from '../services/ticket.service.js';

export const ticketController = {
  create: asyncHandler(async (req, res) => {
    const ticket = await ticketService.createTicket(req.user, req.body);
    success(res, { data: { ticket }, message: 'Ticket created successfully', statusCode: 201 });
  }),

  myTickets: asyncHandler(async (req, res) => {
    const result = await ticketService.listMyTickets(req.user, req.query);
    success(res, { data: result });
  }),

  getById: asyncHandler(async (req, res) => {
    const ticket = await ticketService.getForUser(req.params.ticketId, req.user);
    success(res, { data: { ticket } });
  }),

  update: asyncHandler(async (req, res) => {
    const ticket = await ticketService.updateByUser(
      req.params.ticketId,
      req.user,
      req.body,
    );
    success(res, { data: { ticket }, message: 'Ticket updated successfully' });
  }),

  remove: asyncHandler(async (req, res) => {
    const result = await ticketService.deleteByUser(req.params.ticketId, req.user);
    success(res, { data: result, message: 'Ticket deleted successfully' });
  }),
};
