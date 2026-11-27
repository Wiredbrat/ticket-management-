export const STATUSES = Object.freeze({
  OPEN: 'OPEN',
  IN_PROGRESS: 'IN_PROGRESS',
  RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED',
});

export const PRIORITIES = Object.freeze({
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  URGENT: 'URGENT',
});

export const CATEGORIES = Object.freeze({
  TECHNICAL: 'Technical Issue',
  ACCOUNT: 'Account Issue',
  PAYMENT: 'Payment Issue',
  BUG: 'Bug Report',
  FEATURE: 'Feature Request',
  OTHER: 'Other',
});

export const STATUS_VALUES = Object.values(STATUSES);
export const PRIORITY_VALUES = Object.values(PRIORITIES);
export const CATEGORY_VALUES = Object.values(CATEGORIES);

// A ticket is locked to user edits/removal once work on it has begun.
export const USER_EDITABLE_STATUSES = Object.freeze([STATUSES.OPEN]);
export const USER_DELETABLE_STATUSES = Object.freeze([STATUSES.OPEN]);

export const RESOLVED_STATUSES = Object.freeze([STATUSES.RESOLVED, STATUSES.CLOSED]);

export const DEFAULT_TICKET_PRIORITY = PRIORITIES.MEDIUM;
