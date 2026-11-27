import { emitDomainEvent } from './events/index.js';
import { EVENTS } from '../config/constants/events.js';
import { ROLES } from '../config/constants/roles.js';
import {
  PRIORITY_VALUES,
  RESOLVED_STATUSES,
  STATUSES,
  USER_DELETABLE_STATUSES,
  USER_EDITABLE_STATUSES,
} from '../config/constants/tickets.js';
import { Comment } from '../models/Comment.js';
import { Ticket } from '../models/Ticket.js';
import { User } from '../models/User.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { activityService } from './activity.service.js';
import { badRequest, forbidden, notFound } from '../utils/AppError.js';
import { escapeRegex, paginationMeta, toDateEnd, toDateStart } from '../utils/query.js';

const POPULATED_FIELDS = 'name email role';

function assertTicketOwner(ticket, user) {
  if (String(ticket.createdBy) !== String(user._id)) {
    throw forbidden('You can only access your own tickets');
  }
}

function assertUserEditable(ticket, allowedStatuses, action) {
  if (!allowedStatuses.includes(ticket.status)) {
    throw forbidden(
      `A ticket can only be ${action} while its status is ${allowedStatuses.join(' or ')}`,
    );
  }
}

async function populateTicket(ticket) {
  await ticket.populate('createdBy', POPULATED_FIELDS);
  await ticket.populate('assignedTo', POPULATED_FIELDS);
  return ticket;
}

async function findTicketOrThrow(ticketId) {
  const ticket = await Ticket.findById(ticketId);
  if (!ticket) throw notFound('Ticket not found');
  return ticket;
}

async function recordAndEmit({
  ticketId,
  actorId,
  eventName,
  action,
  description,
  metadata = {},
  extraPayload = {},
}) {
  const log = await activityService.logActivity({
    ticket: ticketId,
    performedBy: actorId,
    action,
    description,
    metadata,
  });

  emitDomainEvent(eventName, {
    ticketId,
    actorId,
    activityLogId: log._id.toString(),
    metadata,
    ...extraPayload,
  });
}

function buildFilter(scope, query) {
  const filter = { ...scope };

  if (query.search) {
    const pattern = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [{ title: pattern }, { description: pattern }];
  }
  if (query.status) filter.status = query.status;
  if (query.priority) filter.priority = query.priority;
  if (query.category) filter.category = query.category;
  if (query.assignedTo) filter.assignedTo = query.assignedTo;

  const from = toDateStart(query.dateFrom);
  const to = toDateEnd(query.dateTo);
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = from;
    if (to) filter.createdAt.$lte = to;
  }

  return filter;
}

export const ticketService = {
  async createTicket(user, payload) {
    const ticket = await Ticket.create({
      ...payload,
      createdBy: user._id,
      status: STATUSES.OPEN,
    });

    await recordAndEmit({
      ticketId: ticket._id,
      actorId: user._id,
      eventName: EVENTS.TICKET_CREATED,
      action: 'TICKET_CREATED',
      description: 'Ticket created',
    });

    await populateTicket(ticket);
    return ticket.toJSON();
  },

  async listTickets(scope, query) {
    const filter = buildFilter(scope, query);
    const sort = { [query.sortBy]: query.sortOrder === 'asc' ? 1 : -1 };
    const skip = (query.page - 1) * query.limit;

    const baseQuery = Ticket.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(query.limit);

    if (query.sortBy === 'title') {
      baseQuery.collation({ locale: 'en', strength: 2 });
    }

    const [tickets, total] = await Promise.all([
      baseQuery
        .populate('createdBy', POPULATED_FIELDS)
        .populate('assignedTo', POPULATED_FIELDS),
      Ticket.countDocuments(filter),
    ]);

    return {
      tickets: tickets.map((ticket) => ticket.toJSON()),
      pagination: paginationMeta({ page: query.page, limit: query.limit, total }),
    };
  },

  async listMyTickets(user, query) {
    return this.listTickets({ createdBy: user._id }, query);
  },

  async listAllTickets(query) {
    return this.listTickets({}, query);
  },

  async getForUser(ticketId, user) {
    const ticket = await findTicketOrThrow(ticketId);
    if (user.role !== ROLES.ADMIN) assertTicketOwner(ticket, user);
    await populateTicket(ticket);
    return ticket.toJSON();
  },

  async getAnyTicket(ticketId) {
    const ticket = await findTicketOrThrow(ticketId);
    await populateTicket(ticket);
    return ticket.toJSON();
  },

  async updateByUser(ticketId, user, payload) {
    const ticket = await findTicketOrThrow(ticketId);
    assertTicketOwner(ticket, user);
    assertUserEditable(ticket, USER_EDITABLE_STATUSES, 'edited');

    const changes = [];
    for (const field of Object.keys(payload)) {
      if (ticket[field] !== payload[field]) {
        changes.push({
          field,
          from: ticket[field],
          to: payload[field],
        });
        ticket[field] = payload[field];
      }
    }

    if (changes.length) {
      await ticket.save();
      await recordAndEmit({
        ticketId: ticket._id,
        actorId: user._id,
        eventName: EVENTS.TICKET_UPDATED,
        action: 'TICKET_UPDATED',
        description: `Ticket updated: ${changes.map((change) => change.field).join(', ')}`,
        metadata: { changes },
      });
    }

    await populateTicket(ticket);
    return ticket.toJSON();
  },

  async deleteByUser(ticketId, user) {
    const ticket = await findTicketOrThrow(ticketId);
    assertTicketOwner(ticket, user);
    assertUserEditable(ticket, USER_DELETABLE_STATUSES, 'deleted');

    await Promise.all([
      Comment.deleteMany({ ticket: ticket._id }),
      ActivityLog.deleteMany({ ticket: ticket._id }),
    ]);
    await ticket.deleteOne();
    return { id: ticket._id.toString() };
  },

  async updateStatus(ticketId, actor, status) {
    const ticket = await findTicketOrThrow(ticketId);
    const from = ticket.status;
    if (from === status) {
      await populateTicket(ticket);
      return ticket.toJSON();
    }

    ticket.status = status;
    ticket.resolvedAt = RESOLVED_STATUSES.includes(status) ? new Date() : null;
    await ticket.save();

    const metadata = { from, to: status };
    await recordAndEmit({
      ticketId: ticket._id,
      actorId: actor._id,
      eventName: EVENTS.TICKET_STATUS_CHANGED,
      action: 'STATUS_CHANGED',
      description: `Status changed from ${from} to ${status}`,
      metadata,
    });

    if (status === STATUSES.RESOLVED) {
      await recordAndEmit({
        ticketId: ticket._id,
        actorId: actor._id,
        eventName: EVENTS.TICKET_RESOLVED,
        action: 'TICKET_RESOLVED',
        description: 'Ticket resolved',
        metadata,
      });
    }

    await populateTicket(ticket);
    return ticket.toJSON();
  },

  async updatePriority(ticketId, actor, priority) {
    if (!PRIORITY_VALUES.includes(priority)) throw forbidden('Invalid priority');

    const ticket = await findTicketOrThrow(ticketId);
    const from = ticket.priority;
    if (from === priority) {
      await populateTicket(ticket);
      return ticket.toJSON();
    }

    ticket.priority = priority;
    await ticket.save();

    const metadata = { from, to: priority };
    await recordAndEmit({
      ticketId: ticket._id,
      actorId: actor._id,
      eventName: EVENTS.TICKET_PRIORITY_CHANGED,
      action: 'PRIORITY_CHANGED',
      description: `Priority changed from ${from} to ${priority}`,
      metadata,
    });

    await populateTicket(ticket);
    return ticket.toJSON();
  },

  async assign(ticketId, actor, assigneeId) {
    if (assigneeId) {
      const assignee = await User.findById(assigneeId).select('role');
      if (!assignee) throw badRequest('Assignee does not exist');
      if (assignee.role !== ROLES.ADMIN) {
        throw badRequest('Tickets can only be assigned to administrators');
      }
    }

    const ticket = await findTicketOrThrow(ticketId);
    const from = ticket.assignedTo ? String(ticket.assignedTo) : null;
    const to = assigneeId ? String(assigneeId) : null;
    if (from === to) {
      await populateTicket(ticket);
      return ticket.toJSON();
    }

    ticket.assignedTo = assigneeId || null;
    await ticket.save();

    const metadata = { from, to };
    await recordAndEmit({
      ticketId: ticket._id,
      actorId: actor._id,
      eventName: EVENTS.TICKET_ASSIGNED,
      action: 'TICKET_ASSIGNED',
      description: to ? 'Ticket assigned to an administrator' : 'Ticket unassigned',
      metadata,
      extraPayload: { assigneeId: to },
    });

    await populateTicket(ticket);
    return ticket.toJSON();
  },
};
