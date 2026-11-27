import { ActivityLog } from '../models/ActivityLog.js';
import { Ticket } from '../models/Ticket.js';
import { forbidden, notFound } from '../utils/AppError.js';
import { ROLES } from '../config/constants/roles.js';

export const activityService = {
  /**
   * Audit records are written synchronously by the service that performs the
   * primary operation. This is deliberate: an in-memory event listener must
   * never be the only place an essential audit record lives.
   */
  async logActivity({ ticket, performedBy, action, description, metadata = {} }) {
    return ActivityLog.create({
      ticket,
      performedBy,
      action,
      description,
      metadata,
    });
  },

  async listForTicket(ticketId, user) {
    const ticket = await Ticket.findById(ticketId);
    if (!ticket) throw notFound('Ticket not found');
    if (user.role !== ROLES.ADMIN && String(ticket.createdBy) !== String(user._id)) {
      throw forbidden('You can only view activity on your own tickets');
    }

    const activities = await ActivityLog.find({ ticket: ticketId })
      .sort({ createdAt: -1 })
      .populate('performedBy', 'name email role')
      .lean();

    return activities.map((activity) => {
      const actor = activity.performedBy
        ? {
            id: activity.performedBy._id.toString(),
            name: activity.performedBy.name,
            email: activity.performedBy.email,
            role: activity.performedBy.role,
          }
        : null;

      return {
        ...activity,
        id: activity._id.toString(),
        actor,
        performedBy: actor?.id || activity.performedBy,
        type: activity.action,
      };
    });
  },
};
