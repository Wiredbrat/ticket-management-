import { Ticket } from '../models/Ticket.js';
import {
  PRIORITY_VALUES,
  STATUSES,
  STATUS_VALUES,
} from '../config/constants/tickets.js';

const POPULATED_FIELDS = 'name email role';

const emptyCounts = (values) =>
  values.reduce((accumulator, value) => ({ ...accumulator, [value]: 0 }), {});

async function countBy(field, values, match = {}) {
  const rows = await Ticket.aggregate([
    { $match: match },
    { $group: { _id: `$${field}`, count: { $sum: 1 } } },
  ]);

  const counts = emptyCounts(values);
  rows.forEach((row) => {
    if (row._id && Object.hasOwn(counts, row._id)) counts[row._id] = row.count;
  });
  return counts;
}

async function creationTrends(days = 14) {
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() - (days - 1));

  const rows = await Ticket.aggregate([
    { $match: { createdAt: { $gte: start } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'UTC' } },
        count: { $sum: 1 },
      },
    },
  ]);

  const counts = new Map(rows.map((row) => [row._id, row.count]));
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + index);
    const key = date.toISOString().slice(0, 10);
    return {
      date: key,
      label: date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      }),
      count: counts.get(key) || 0,
    };
  });
}

export const dashboardService = {
  async getAdminDashboard() {
    const [total, byStatus, byPriority, trends, recentTickets] = await Promise.all([
      Ticket.countDocuments({}),
      countBy('status', STATUS_VALUES),
      countBy('priority', PRIORITY_VALUES),
      creationTrends(),
      Ticket.find({})
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('createdBy', POPULATED_FIELDS)
        .populate('assignedTo', POPULATED_FIELDS)
        .then((tickets) => tickets.map((ticket) => ticket.toJSON())),
    ]);

    const stats = {
      total,
      open: byStatus[STATUSES.OPEN],
      inProgress: byStatus[STATUSES.IN_PROGRESS],
      resolved: byStatus[STATUSES.RESOLVED],
      closed: byStatus[STATUSES.CLOSED],
      highPriority: byPriority.HIGH + byPriority.URGENT,
      byStatus,
      byPriority,
    };

    return {
      stats,
      charts: {
        byStatus: STATUS_VALUES.map((status) => ({ status, count: byStatus[status] })),
        byPriority: PRIORITY_VALUES.map((priority) => ({
          priority,
          count: byPriority[priority],
        })),
        trends,
      },
      trends,
      recentTickets,
    };
  },

  async getUserDashboard(user) {
    const match = { createdBy: user._id };
    const [total, byStatus, recentTickets] = await Promise.all([
      Ticket.countDocuments(match),
      countBy('status', STATUS_VALUES, match),
      Ticket.find(match)
        .sort({ updatedAt: -1 })
        .limit(5)
        .populate('createdBy', POPULATED_FIELDS)
        .populate('assignedTo', POPULATED_FIELDS)
        .then((tickets) => tickets.map((ticket) => ticket.toJSON())),
    ]);

    return {
      stats: {
        total,
        open: byStatus[STATUSES.OPEN],
        inProgress: byStatus[STATUSES.IN_PROGRESS],
        resolved: byStatus[STATUSES.RESOLVED],
        closed: byStatus[STATUSES.CLOSED],
        byStatus,
      },
      recentTickets,
    };
  },
};
