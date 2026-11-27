import { EVENTS } from '../config/constants/events.js';
import { ROLES } from '../config/constants/roles.js';
import { emitDomainEvent } from './events/index.js';
import { Comment } from '../models/Comment.js';
import { Ticket } from '../models/Ticket.js';
import { activityService } from './activity.service.js';
import { forbidden, notFound } from '../utils/AppError.js';

async function assertCanView(ticketId, user) {
  const ticket = await Ticket.findById(ticketId);
  if (!ticket) throw notFound('Ticket not found');
  if (user.role !== ROLES.ADMIN && String(ticket.createdBy) !== String(user._id)) {
    throw forbidden('You can only access your own tickets');
  }
  return ticket;
}

export const commentService = {
  async add(ticketId, user, message) {
    const ticket = await assertCanView(ticketId, user);

    const comment = await Comment.create({
      ticket: ticket._id,
      author: user._id,
      message,
    });

    await Ticket.updateOne({ _id: ticket._id }, { $set: { updatedAt: new Date() } });

    const log = await activityService.logActivity({
      ticket: ticket._id,
      performedBy: user._id,
      action: 'COMMENT_ADDED',
      description: 'Comment added',
      metadata: { commentId: comment._id.toString() },
    });

    emitDomainEvent(EVENTS.COMMENT_ADDED, {
      ticketId: ticket._id.toString(),
      actorId: user._id.toString(),
      commentId: comment._id.toString(),
      activityLogId: log._id.toString(),
    });

    await comment.populate('author', 'name email role');
    return comment.toJSON();
  },

  async list(ticketId, user) {
    await assertCanView(ticketId, user);
    return Comment.find({ ticket: ticketId })
      .sort({ createdAt: 1 })
      .populate('author', 'name email role')
      .lean();
  },
};
