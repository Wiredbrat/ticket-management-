import { ROLES } from '../constants/roles';
import { STATUSES } from '../constants/tickets';
import { getEntityId } from './normalizers';

export function isAdmin(user) {
  return String(user?.role || '').toUpperCase() === ROLES.ADMIN;
}

export function canViewTicket(ticket, user) {
  if (!user) return false;
  if (isAdmin(user)) return true;
  return getEntityId(ticket?.createdBy) === getEntityId(user);
}

function ownsTicket(ticket, user) {
  return Boolean(user) && getEntityId(ticket?.createdBy) === getEntityId(user);
}

// Matches USER_EDITABLE_STATUSES in the backend. Once work starts, the ticket
// is locked to user edits and only an ADMIN may change it.
export function canModifyTicket(ticket, user) {
  if (!canViewTicket(ticket, user) || !ownsTicket(ticket, user)) return false;
  return String(ticket?.status || '').toUpperCase() === STATUSES[0]; // OPEN
}

export function canDeleteTicket(ticket, user) {
  return canModifyTicket(ticket, user);
}
