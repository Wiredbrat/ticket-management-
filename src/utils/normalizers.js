import { CATEGORIES, PRIORITIES, STATUSES } from '../constants/tickets';

export const getEntityId = (entity) =>
  entity?._id ?? entity?.id ?? entity?.ticketId ?? entity?.userId ?? null;

function canonical(value, allowed, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  const normalized = String(value).trim().toUpperCase().replace(/[\s-]+/g, '_');
  return allowed.includes(normalized) ? normalized : fallback;
}

export function normalizeUser(value) {
  if (!value) return null;
  if (typeof value === 'string') {
    const id = value;
    return {
      id,
      name: id.length > 12 ? `${id.slice(0, 8)}…` : id,
      email: '',
      role: null,
    };
  }

  return {
    id: getEntityId(value),
    name:
      value.name ||
      value.fullName ||
      value.username ||
      (value.email ? value.email.split('@')[0] : 'Unknown user'),
    email: value.email || '',
    role: value.role ? String(value.role).toUpperCase() : null,
    avatar: value.avatar || null,
  };
}

export function normalizeTicket(raw = {}) {
  if (!raw || typeof raw !== 'object') return null;

  const createdBy = normalizeUser(raw.createdBy || raw.submittedBy || raw.user);
  const assignedTo = normalizeUser(raw.assignedTo || raw.assignee);

  return {
    id: getEntityId(raw),
    code: raw.code || raw.ticketId || raw.reference || getEntityId(raw),
    title: raw.title || raw.subject || 'Untitled ticket',
    description: raw.description || raw.message || '',
    category: CATEGORIES.includes(raw.category)
      ? raw.category
      : raw.category || 'Other',
    priority: canonical(raw.priority, PRIORITIES, 'MEDIUM'),
    status: canonical(raw.status, STATUSES, 'OPEN'),
    createdBy,
    assignedTo,
    createdAt: raw.createdAt || raw.created_on || null,
    updatedAt: raw.updatedAt || raw.updated_on || raw.createdAt || null,
    resolvedAt: raw.resolvedAt || null,
    commentsCount:
      raw.commentsCount ?? raw.commentCount ?? raw.comments?.length ?? null,
  };
}

export function normalizePagination(raw, fallback = {}) {
  const source = raw?.pagination || raw?.meta || raw || {};
  const page = Number(source.page ?? fallback.page ?? 1) || 1;
  const limit = Number(source.limit ?? source.perPage ?? fallback.limit ?? 10) || 10;
  const total =
    Number(source.total ?? source.totalItems ?? source.count ?? fallback.total ?? 0) || 0;
  const totalPages =
    Number(source.totalPages ?? source.pages ?? fallback.totalPages ?? 0) || 0;

  return {
    page,
    limit,
    total,
    totalPages: totalPages || (total ? Math.ceil(total / limit) : 1),
    hasNextPage:
      source.hasNextPage ?? (totalPages ? page < totalPages : page * limit < total),
    hasPrevPage: source.hasPrevPage ?? page > 1,
  };
}

export function normalizeList(raw, fallback = {}) {
  if (Array.isArray(raw)) {
    return {
      items: raw.map(normalizeTicket).filter(Boolean),
      pagination: normalizePagination({}, fallback),
    };
  }

  const source = raw?.data && !Array.isArray(raw.data) ? raw.data : raw || {};
  const collection =
    source.tickets ||
    source.items ||
    source.results ||
    source.docs ||
    (Array.isArray(source.data) ? source.data : []) ||
    [];

  return {
    items: (Array.isArray(collection) ? collection : [])
      .map(normalizeTicket)
      .filter(Boolean),
    pagination: normalizePagination(source, fallback),
  };
}

export function normalizeSingle(raw, key) {
  const source = raw?.data && typeof raw.data === 'object' ? raw.data : raw || {};
  return normalizeTicket(source[key] || source.ticket || source);
}

export function normalizeAuth(raw) {
  const source = raw?.data && typeof raw.data === 'object' ? raw.data : raw || {};
  return normalizeUser(source.user || source);
}

export function normalizeComments(raw) {
  const source = raw?.data && !Array.isArray(raw.data) ? raw.data : raw;
  const collection = Array.isArray(source)
    ? source
    : source?.comments || source?.items || source?.results || [];

  return (Array.isArray(collection) ? collection : []).map((comment) => ({
    id: getEntityId(comment),
    ticketId: getEntityId(comment.ticket) || comment.ticketId || null,
    author: normalizeUser(
      comment.author || comment.user || comment.createdBy || comment.authorId,
    ),
    message: comment.message || comment.content || comment.text || '',
    createdAt: comment.createdAt || comment.created_at || null,
  }));
}

export function normalizeActivities(raw) {
  const source = raw?.data && !Array.isArray(raw.data) ? raw.data : raw;
  const collection = Array.isArray(source)
    ? source
    : source?.activities || source?.activity || source?.logs || source?.items || [];

  return (Array.isArray(collection) ? collection : []).map((activity) => ({
    id: getEntityId(activity),
    ticketId: getEntityId(activity.ticket) || activity.ticketId || null,
    type: String(activity.type || activity.action || 'UPDATED').toUpperCase(),
    description:
      activity.description || activity.message || activity.action || 'Ticket updated',
    actor: normalizeUser(activity.actor || activity.user || activity.createdBy),
    createdAt: activity.createdAt || activity.created_at || activity.timestamp || null,
  }));
}

function countFrom(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function countsFromObject(source) {
  const result = {};
  STATUSES.forEach((status) => {
    result[status] = countFrom(
      source?.[status] ??
        source?.[status.toLowerCase()] ??
        source?.[status.toLowerCase().replace('_', '')],
      0,
    );
  });
  return result;
}

function countsFromArray(collection, key = 'status', allowed = STATUSES) {
  const result = {};
  (Array.isArray(collection) ? collection : []).forEach((entry) => {
    const value = canonical(entry?.[key] || entry?._id || entry?.name, allowed, null);
    if (value) result[value] = countFrom(entry?.count, 0);
  });
  return result;
}

function resolveCounts(raw, key, allowed) {
  if (Array.isArray(raw)) return countsFromArray(raw, key, allowed || STATUSES);
  if (!raw || typeof raw !== 'object') return {};
  if (allowed) {
    const result = {};
    allowed.forEach((item) => {
      result[item] = countFrom(raw[item] ?? raw[item.toLowerCase()], 0);
    });
    return result;
  }
  return countsFromObject(raw);
}

export function normalizeStats(raw = {}) {
  const source = raw?.data && !Array.isArray(raw.data) ? raw.data : raw || {};
  const stats = source.stats || source.counts || source;
  const byStatus = resolveCounts(
    stats.byStatus || stats.statuses || stats.statusCounts || stats.by_status,
    'status',
    STATUSES,
  );
  const byPriority = resolveCounts(
    stats.byPriority || stats.priorities || stats.priorityCounts || stats.by_priority,
    'priority',
    PRIORITIES,
  );

  return {
    total: countFrom(stats.total ?? stats.totalTickets ?? stats.all, 0),
    open: countFrom(stats.open ?? byStatus.OPEN, 0),
    inProgress: countFrom(
      stats.inProgress ?? stats.in_progress ?? byStatus.IN_PROGRESS,
      0,
    ),
    resolved: countFrom(stats.resolved ?? byStatus.RESOLVED, 0),
    closed: countFrom(stats.closed ?? byStatus.CLOSED, 0),
    highPriority: countFrom(
      stats.highPriority ??
        stats.high_priority ??
        stats.urgent ??
        (byPriority.HIGH || 0) + (byPriority.URGENT || 0),
      0,
    ),
    byStatus,
    byPriority,
  };
}

export function normalizeTrends(raw) {
  const collection = Array.isArray(raw)
    ? raw
    : raw?.trends || raw?.ticketTrends || raw?.creationTrends || raw?.data || [];

  return (Array.isArray(collection) ? collection : []).map((entry) => ({
    date:
      entry.date ||
      entry.label ||
      entry.day ||
      entry._id ||
      entry.createdAt ||
      '',
    count: countFrom(entry.count ?? entry.total ?? entry.tickets, 0),
  }));
}

export function normalizeAdminDashboard(raw = {}) {
  const source = raw?.data && !Array.isArray(raw.data) ? raw.data : raw || {};
  const stats = normalizeStats(source.stats || source);
  const chartsSource = source.charts || source;

  return {
    stats: {
      ...stats,
      byStatus: resolveCounts(
        chartsSource.byStatus || chartsSource.statuses || stats.byStatus,
        'status',
        STATUSES,
      ),
      byPriority: resolveCounts(
        chartsSource.byPriority || chartsSource.priorities || stats.byPriority,
        'priority',
        PRIORITIES,
      ),
    },
    trends: normalizeTrends(chartsSource.trends || chartsSource.ticketTrends),
    recentTickets: (
      source.recentTickets ||
      source.recent ||
      source.tickets ||
      []
    )
      .map(normalizeTicket)
      .filter(Boolean),
  };
}
