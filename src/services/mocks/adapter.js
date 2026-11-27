import { CATEGORIES, PRIORITIES, STATUSES, STATUS_LABELS, PRIORITY_LABELS } from '../../constants/tickets';
import {
  clearSession,
  findUser,
  getSessionUserId,
  loadDb,
  publicUser,
  publicUserById,
  saveDb,
  setSession,
} from './db';

/** Mock Axios adapter. Only installed when VITE_USE_MOCKS=true. */

const DAY = 24 * 60 * 60 * 1000;
const clone = (value) => JSON.parse(JSON.stringify(value));
const uniqueId = (prefix) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

class MockHttpError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const fail = (status, message, code = 'MOCK_ERROR') => {
  throw new MockHttpError(status, message, code);
};

const ok = (config, data, status = 200) =>
  Promise.resolve({
    data,
    status,
    statusText: status === 201 ? 'Created' : 'OK',
    headers: { 'content-type': 'application/json' },
    config,
  });

function parseBody(config) {
  if (!config.data) return {};
  if (typeof config.data === 'string') {
    try {
      return JSON.parse(config.data);
    } catch {
      return {};
    }
  }
  return config.data;
}

function publicTicket(db, ticket) {
  if (!ticket) return null;
  return {
    ...clone(ticket),
    createdBy: publicUserById(db, ticket.createdBy),
    assignedTo: publicUserById(db, ticket.assignedTo),
  };
}

function publicComment(db, comment) {
  return {
    ...clone(comment),
    author: publicUserById(db, comment.authorId),
  };
}

function publicActivity(db, activity) {
  return {
    ...clone(activity),
    actor: publicUserById(db, activity.actorId),
  };
}

function requireAuth() {
  const db = loadDb();
  const user = findUser(db, getSessionUserId());
  if (!user) fail(401, 'Authentication required', 'UNAUTHENTICATED');
  return { db, user };
}

function requireAdmin() {
  const context = requireAuth();
  if (context.user.role !== 'ADMIN') {
    fail(403, 'Administrator access is required', 'FORBIDDEN');
  }
  return context;
}

function assertTicketAccess(ticket, user) {
  if (!ticket) fail(404, 'Ticket not found', 'NOT_FOUND');
  if (user.role !== 'ADMIN' && ticket.createdBy !== user.id) {
    fail(403, 'You do not have access to this ticket', 'FORBIDDEN');
  }
}

function findTicket(db, id) {
  return db.tickets.find((ticket) => ticket.id === id || ticket.code === id) || null;
}

function addActivity(db, ticketId, type, description, actorId) {
  db.activities.push({
    id: uniqueId('act'),
    ticketId,
    type,
    description,
    actorId,
    createdAt: new Date().toISOString(),
  });
}

const STATUS_RANK = Object.fromEntries(STATUSES.map((status, index) => [status, index]));
const PRIORITY_RANK = Object.fromEntries(PRIORITIES.map((priority, index) => [priority, index]));

function filterTickets(db, tickets, params, user, scope) {
  let result = [...tickets];

  if (scope === 'my') {
    result = result.filter((ticket) => ticket.createdBy === user.id);
  }

  const search = String(params.search || '').trim().toLowerCase();
  if (search) {
    result = result.filter((ticket) => {
      const submitter = publicUserById(db, ticket.createdBy);
      return [
        ticket.code,
        ticket.title,
        ticket.description,
        ticket.category,
        submitter?.name,
        submitter?.email,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(search));
    });
  }

  if (params.status) {
    result = result.filter((ticket) => ticket.status === params.status);
  }
  if (params.priority) {
    result = result.filter((ticket) => ticket.priority === params.priority);
  }
  if (params.category) {
    result = result.filter((ticket) => ticket.category === params.category);
  }
  if (params.dateFrom) {
    const from = new Date(`${params.dateFrom}T00:00:00`).getTime();
    result = result.filter((ticket) => new Date(ticket.createdAt).getTime() >= from);
  }
  if (params.dateTo) {
    const to = new Date(`${params.dateTo}T23:59:59.999`).getTime();
    result = result.filter((ticket) => new Date(ticket.createdAt).getTime() <= to);
  }

  const sortBy = ['createdAt', 'updatedAt', 'title', 'status', 'priority'].includes(
    params.sortBy,
  )
    ? params.sortBy
    : 'createdAt';
  const direction = params.sortOrder === 'asc' ? 1 : -1;

  result.sort((a, b) => {
    let comparison;
    if (sortBy === 'priority') {
      comparison = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
    } else if (sortBy === 'status') {
      comparison = STATUS_RANK[a.status] - STATUS_RANK[b.status];
    } else if (sortBy === 'title') {
      comparison = String(a.title).localeCompare(String(b.title));
    } else {
      comparison = new Date(a[sortBy]).getTime() - new Date(b[sortBy]).getTime();
    }
    return comparison * direction;
  });

  const page = Math.max(Number(params.page) || 1, 1);
  const limit = Math.min(Math.max(Number(params.limit) || 10, 1), 100);
  const total = result.length;
  const totalPages = Math.max(Math.ceil(total / limit), 1);
  const start = (page - 1) * limit;

  return {
    tickets: result.slice(start, start + limit).map((ticket) => publicTicket(db, ticket)),
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
}

function buildDashboard(db) {
  const byStatus = Object.fromEntries(STATUSES.map((status) => [status, 0]));
  const byPriority = Object.fromEntries(PRIORITIES.map((priority) => [priority, 0]));

  db.tickets.forEach((ticket) => {
    if (ticket.status in byStatus) byStatus[ticket.status] += 1;
    if (ticket.priority in byPriority) byPriority[ticket.priority] += 1;
  });

  const days = 14;
  const trends = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = new Date(Date.now() - offset * DAY);
    const key = date.toISOString().slice(0, 10);
    trends.push({
      date: key,
      label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      count: db.tickets.filter((ticket) => ticket.createdAt.slice(0, 10) === key).length,
    });
  }

  const recentTickets = [...db.tickets]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6)
    .map((ticket) => publicTicket(db, ticket));

  return {
    stats: {
      total: db.tickets.length,
      open: byStatus.OPEN,
      inProgress: byStatus.IN_PROGRESS,
      resolved: byStatus.RESOLVED,
      closed: byStatus.CLOSED,
      highPriority: byPriority.HIGH + byPriority.URGENT,
      byStatus,
      byPriority,
    },
    charts: {
      byStatus: STATUSES.map((status) => ({ status, count: byStatus[status] })),
      byPriority: PRIORITIES.map((priority) => ({ priority, count: byPriority[priority] })),
      trends,
    },
    recentTickets,
  };
}

async function mockAdapter(config) {
  if (config.signal?.aborted) {
    const error = new Error('Request aborted');
    error.code = 'ERR_CANCELED';
    throw error;
  }

  await new Promise((resolve) => setTimeout(resolve, 180 + Math.random() * 140));

  const method = String(config.method || 'get').toLowerCase();
  const path = String(config.url || '')
    .split('?')[0]
    .replace(/^\/+|\/+$/g, '');
  const params = { ...(config.params || {}) };
  const body = parseBody(config);

  try {
    // ---------- Authentication ----------
    if (path === 'auth/register' && method === 'post') {
      const db = loadDb();
      const name = String(body.name || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');

      if (name.length < 2) fail(400, 'Name must be at least 2 characters');
      if (!/^\S+@\S+\.\S+$/.test(email)) fail(400, 'Enter a valid email address');
      if (password.length < 8) fail(400, 'Password must be at least 8 characters');
      if (db.users.some((user) => user.email.toLowerCase() === email)) {
        fail(409, 'An account with this email already exists');
      }

      const user = {
        id: uniqueId('usr'),
        name,
        email,
        password,
        role: 'USER',
      };
      db.users.push(user);
      saveDb(db);
      setSession(user.id);

      return ok(config, { user: publicUser(user), message: 'Account created successfully' }, 201);
    }

    if (path === 'auth/login' && method === 'post') {
      const db = loadDb();
      const email = String(body.email || '').trim().toLowerCase();
      const user = db.users.find((item) => item.email.toLowerCase() === email);

      if (!user || user.password !== String(body.password || '')) {
        fail(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
      }

      setSession(user.id);
      return ok(config, { user: publicUser(user), message: 'Signed in successfully' });
    }

    if (path === 'auth/logout' && method === 'post') {
      clearSession();
      return ok(config, { message: 'Signed out successfully' });
    }

    if (path === 'auth/me' && method === 'get') {
      const { user } = requireAuth();
      return ok(config, { user: publicUser(user) });
    }

    // ---------- Admin operations ----------
    if (path === 'admin/dashboard' && method === 'get') {
      const { db } = requireAdmin();
      return ok(config, buildDashboard(db));
    }

    const adminAction = path.match(/^admin\/tickets\/([^/]+)\/(status|priority|assign)$/);
    if (adminAction && method === 'patch') {
      const { db, user } = requireAdmin();
      const [, ticketId, action] = adminAction;
      const ticket = findTicket(db, ticketId);
      if (!ticket) fail(404, 'Ticket not found');

      if (action === 'status') {
        const status = String(body.status || '').toUpperCase().replace(/[\s-]+/g, '_');
        if (!STATUSES.includes(status)) fail(400, 'Invalid status');
        const previous = ticket.status;
        ticket.status = status;
        ticket.updatedAt = new Date().toISOString();
        ticket.resolvedAt =
          status === 'RESOLVED' || status === 'CLOSED' ? ticket.updatedAt : null;
        if (previous !== status) {
          addActivity(
            db,
            ticket.id,
            'STATUS_CHANGED',
            `Status changed from ${STATUS_LABELS[previous] || previous} to ${STATUS_LABELS[status]}`,
            user.id,
          );
          if (status === 'RESOLVED') {
            addActivity(db, ticket.id, 'RESOLVED', 'Ticket marked as resolved', user.id);
          }
        }
      }

      if (action === 'priority') {
        const priority = String(body.priority || '').toUpperCase();
        if (!PRIORITIES.includes(priority)) fail(400, 'Invalid priority');
        const previous = ticket.priority;
        ticket.priority = priority;
        ticket.updatedAt = new Date().toISOString();
        if (previous !== priority) {
          addActivity(
            db,
            ticket.id,
            'PRIORITY_CHANGED',
            `Priority changed from ${PRIORITY_LABELS[previous]} to ${PRIORITY_LABELS[priority]}`,
            user.id,
          );
        }
      }

      if (action === 'assign') {
        const rawAssignee = body.assigneeId ?? body.assignedTo ?? body.userId ?? body.adminId;
        const assigneeId =
          typeof rawAssignee === 'object' && rawAssignee !== null
            ? rawAssignee.id || rawAssignee._id
            : rawAssignee;

        if (assigneeId === null || assigneeId === undefined || assigneeId === '') {
          ticket.assignedTo = null;
          addActivity(db, ticket.id, 'ASSIGNED', 'Ticket unassigned', user.id);
        } else {
          const assignee = findUser(db, String(assigneeId));
          if (!assignee || assignee.role !== 'ADMIN') {
            fail(400, 'Assignee must be an administrator');
          }
          ticket.assignedTo = assignee.id;
          addActivity(
            db,
            ticket.id,
            'ASSIGNED',
            `Ticket assigned to ${assignee.name}`,
            user.id,
          );
        }
        ticket.updatedAt = new Date().toISOString();
      }

      saveDb(db);
      return ok(config, { ticket: publicTicket(db, ticket), message: 'Ticket updated' });
    }

    if (path === 'admin/tickets' && method === 'get') {
      const { db, user } = requireAdmin();
      return ok(config, filterTickets(db, db.tickets, params, user, 'admin'));
    }

    const adminDetail = path.match(/^admin\/tickets\/([^/]+)$/);
    if (adminDetail && method === 'get') {
      const { db } = requireAdmin();
      return ok(config, { ticket: publicTicket(db, findTicket(db, adminDetail[1])) });
    }

    // ---------- Tickets ----------
    if (path === 'tickets/my-tickets' && method === 'get') {
      const { db, user } = requireAuth();
      return ok(config, filterTickets(db, db.tickets, params, user, 'my'));
    }

    if (path === 'tickets' && method === 'post') {
      const { db, user } = requireAuth();
      const title = String(body.title || '').trim();
      const description = String(body.description || '').trim();
      const category = String(body.category || '');
      const priority = String(body.priority || '').toUpperCase();

      if (title.length < 5) fail(400, 'Title must be at least 5 characters');
      if (description.length < 20) fail(400, 'Description must be at least 20 characters');
      if (!CATEGORIES.includes(category)) fail(400, 'Select a valid category');
      if (!PRIORITIES.includes(priority)) fail(400, 'Select a valid priority');

      const nextNumber =
        db.tickets.reduce((max, ticket) => {
          const parsed = Number(String(ticket.code || '').split('-')[1]);
          return Number.isFinite(parsed) ? Math.max(max, parsed) : max;
        }, 1042) + 1;
      const code = `TKT-${nextNumber}`;
      const now = new Date().toISOString();

      const ticket = {
        id: code,
        code,
        title,
        description,
        category,
        priority,
        status: 'OPEN',
        createdBy: user.id,
        assignedTo: null,
        createdAt: now,
        updatedAt: now,
        resolvedAt: null,
      };

      db.tickets.unshift(ticket);
      addActivity(db, ticket.id, 'CREATED', 'Ticket created', user.id);
      saveDb(db);

      return ok(config, { ticket: publicTicket(db, ticket), message: 'Ticket created successfully' }, 201);
    }

    const commentsRoute = path.match(/^tickets\/([^/]+)\/comments$/);
    if (commentsRoute) {
      const { db, user } = requireAuth();
      const ticket = findTicket(db, commentsRoute[1]);
      assertTicketAccess(ticket, user);

      if (method === 'get') {
        const comments = db.comments
          .filter((comment) => comment.ticketId === ticket.id)
          .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
          .map((comment) => publicComment(db, comment));
        return ok(config, { comments });
      }

      if (method === 'post') {
        const message = String(body.message || body.content || '').trim();
        if (!message) fail(400, 'Comment cannot be empty');
        if (message.length > 2000) fail(400, 'Comment must be 2000 characters or fewer');

        const comment = {
          id: uniqueId('cmt'),
          ticketId: ticket.id,
          authorId: user.id,
          message,
          createdAt: new Date().toISOString(),
        };
        db.comments.push(comment);
        ticket.updatedAt = comment.createdAt;
        addActivity(db, ticket.id, 'COMMENT_ADDED', 'Comment added', user.id);
        saveDb(db);

        return ok(
          config,
          { comment: publicComment(db, comment), message: 'Comment added' },
          201,
        );
      }
    }

    const activityRoute = path.match(/^tickets\/([^/]+)\/activity$/);
    if (activityRoute && method === 'get') {
      const { db, user } = requireAuth();
      const ticket = findTicket(db, activityRoute[1]);
      assertTicketAccess(ticket, user);
      const activities = db.activities
        .filter((activity) => activity.ticketId === ticket.id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .map((activity) => publicActivity(db, activity));
      return ok(config, { activities });
    }

    const ticketRoute = path.match(/^tickets\/([^/]+)$/);
    if (ticketRoute) {
      const { db, user } = requireAuth();
      const ticket = findTicket(db, ticketRoute[1]);
      assertTicketAccess(ticket, user);

      if (method === 'get') {
        return ok(config, { ticket: publicTicket(db, ticket) });
      }

      if (method === 'patch') {
        const allowed = ['title', 'description', 'category', 'priority'];
        const updates = {};
        allowed.forEach((field) => {
          if (body[field] !== undefined) updates[field] = body[field];
        });

        if (updates.title !== undefined && String(updates.title).trim().length < 5) {
          fail(400, 'Title must be at least 5 characters');
        }
        if (updates.description !== undefined && String(updates.description).trim().length < 20) {
          fail(400, 'Description must be at least 20 characters');
        }
        if (updates.category !== undefined && !CATEGORIES.includes(updates.category)) {
          fail(400, 'Select a valid category');
        }
        if (updates.priority !== undefined) {
          updates.priority = String(updates.priority).toUpperCase();
          if (!PRIORITIES.includes(updates.priority)) fail(400, 'Select a valid priority');
          if (updates.priority !== ticket.priority) {
            addActivity(
              db,
              ticket.id,
              'PRIORITY_CHANGED',
              `Priority changed from ${PRIORITY_LABELS[ticket.priority]} to ${PRIORITY_LABELS[updates.priority]}`,
              user.id,
            );
          }
        }

        Object.assign(ticket, updates);
        ticket.updatedAt = new Date().toISOString();
        addActivity(db, ticket.id, 'UPDATED', 'Ticket details updated', user.id);
        saveDb(db);
        return ok(config, { ticket: publicTicket(db, ticket), message: 'Ticket updated successfully' });
      }

      if (method === 'delete') {
        db.tickets = db.tickets.filter((item) => item.id !== ticket.id);
        db.comments = db.comments.filter((comment) => comment.ticketId !== ticket.id);
        db.activities = db.activities.filter((activity) => activity.ticketId !== ticket.id);
        saveDb(db);
        return ok(config, { message: 'Ticket deleted successfully' });
      }
    }

    fail(404, `No mock endpoint for ${method.toUpperCase()} /${path}`, 'NOT_FOUND');
  } catch (error) {
    if (error instanceof MockHttpError) {
      const response = {
        data: { message: error.message, code: error.code },
        status: error.status,
        statusText: 'Error',
        headers: { 'content-type': 'application/json' },
        config,
      };
      const wrapper = new Error(error.message);
      wrapper.isAxiosError = true;
      wrapper.response = response;
      wrapper.config = config;
      wrapper.status = error.status;
      throw wrapper;
    }
    throw error;
  }
}

export default mockAdapter;
