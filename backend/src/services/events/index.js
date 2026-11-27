import { EVENTS } from '../../config/constants/events.js';
import { onDomainEvent } from './domainEvents.js';
import { handleActivityEvent } from './listeners/activityListener.js';
import { handleEmailEvent } from './listeners/emailListener.js';

const EMAIL_EVENTS = new Set([
  EVENTS.TICKET_CREATED,
  EVENTS.COMMENT_ADDED,
  EVENTS.TICKET_ASSIGNED,
  EVENTS.TICKET_STATUS_CHANGED,
  EVENTS.TICKET_RESOLVED,
]);

let registered = false;

export function registerEventListeners() {
  if (registered) return;
  registered = true;

  for (const eventName of Object.values(EVENTS)) {
    onDomainEvent(eventName, handleActivityEvent);
    if (EMAIL_EVENTS.has(eventName)) {
      onDomainEvent(eventName, handleEmailEvent);
    }
  }
}

export { emitDomainEvent } from './domainEvents.js';
