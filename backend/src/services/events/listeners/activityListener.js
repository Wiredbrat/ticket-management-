import { ACTIVITY_ACTIONS, EVENTS } from '../../../config/constants/events.js';
import { activityService } from '../../activity.service.js';

const eventActivity = {
  [EVENTS.TICKET_CREATED]: {
    action: ACTIVITY_ACTIONS.TICKET_CREATED,
    description: 'Ticket created',
  },
  [EVENTS.TICKET_UPDATED]: {
    action: ACTIVITY_ACTIONS.TICKET_UPDATED,
    description: 'Ticket updated',
  },
  [EVENTS.TICKET_STATUS_CHANGED]: {
    action: ACTIVITY_ACTIONS.STATUS_CHANGED,
    description: 'Status changed',
  },
  [EVENTS.TICKET_PRIORITY_CHANGED]: {
    action: ACTIVITY_ACTIONS.PRIORITY_CHANGED,
    description: 'Priority changed',
  },
  [EVENTS.TICKET_ASSIGNED]: {
    action: ACTIVITY_ACTIONS.TICKET_ASSIGNED,
    description: 'Assignment changed',
  },
  [EVENTS.COMMENT_ADDED]: {
    action: ACTIVITY_ACTIONS.COMMENT_ADDED,
    description: 'Comment added',
  },
  [EVENTS.TICKET_RESOLVED]: {
    action: ACTIVITY_ACTIONS.TICKET_RESOLVED,
    description: 'Ticket resolved',
  },
};

/**
 * Fallback listener for events emitted without a pre-persisted audit record.
 * Normal services persist the audit row first and pass `activityLogId`, so this
 * listener becomes an idempotent no-op in the common path.
 */
export async function handleActivityEvent({ eventName, payload }) {
  if (payload.activityLogId) return;

  const fallback = eventActivity[eventName];
  if (!fallback) return;

  await activityService.logActivity({
    ticket: payload.ticketId,
    performedBy: payload.actorId,
    action: payload.action || fallback.action,
    description: payload.description || fallback.description,
    metadata: payload.metadata || {},
  });
}
