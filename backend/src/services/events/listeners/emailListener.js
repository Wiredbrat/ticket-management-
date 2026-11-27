import { EVENTS } from '../../../config/constants/events.js';
import { Comment } from '../../../models/Comment.js';
import { Ticket } from '../../../models/Ticket.js';
import { User } from '../../../models/User.js';
import { emailTemplates } from '../../emailTemplates.js';
import { sendTemplateEmail } from '../../emailService.js';

async function loadContext(payload) {
  const ticket = await Ticket.findById(payload.ticketId)
    .populate('createdBy', 'name email')
    .populate('assignedTo', 'name email');
  if (!ticket) return null;

  const actor = payload.actorId
    ? await User.findById(payload.actorId).select('name email role')
    : null;

  return { ticket, actor };
}

const uniqueEmails = (...values) =>
  [...new Set(values.filter(Boolean).map((value) => String(value).toLowerCase()))];

export async function handleEmailEvent({ eventName, payload }) {
  const context = await loadContext(payload);
  if (!context) return;

  const { ticket, actor } = context;
  const ownerEmail = ticket.createdBy?.email;

  switch (eventName) {
    case EVENTS.TICKET_CREATED:
      await sendTemplateEmail(ownerEmail, emailTemplates.ticketCreated, {
        ticket,
        actor,
      });
      break;

    case EVENTS.COMMENT_ADDED: {
      const comment = await Comment.findById(payload.commentId).populate(
        'author',
        'name email',
      );
      if (!comment) break;
      const commenterId = String(comment.author?._id || comment.author);
      const isOwnerCommenting = commenterId === String(ticket.createdBy?._id);
      const recipients = isOwnerCommenting
        ? uniqueEmails(ticket.assignedTo?.email)
        : uniqueEmails(ownerEmail);

      for (const to of recipients) {
        await sendTemplateEmail(to, emailTemplates.commentAdded, {
          ticket,
          actor: comment.author || actor,
          comment,
        });
      }
      break;
    }

    case EVENTS.TICKET_ASSIGNED: {
      const assignee = payload.assigneeId
        ? await User.findById(payload.assigneeId).select('name email')
        : null;
      for (const to of uniqueEmails(assignee?.email, ownerEmail)) {
        await sendTemplateEmail(to, emailTemplates.ticketAssigned, {
          ticket,
          actor,
          assignee,
        });
      }
      break;
    }

    case EVENTS.TICKET_STATUS_CHANGED:
      if (payload.metadata?.to === 'RESOLVED') break; // handled by ticket.resolved
      await sendTemplateEmail(ownerEmail, emailTemplates.statusChanged, {
        ticket,
        actor,
        metadata: payload.metadata,
      });
      break;

    case EVENTS.TICKET_RESOLVED:
      await sendTemplateEmail(ownerEmail, emailTemplates.ticketResolved, {
        ticket,
        actor,
      });
      break;

    default:
      break;
  }
}
