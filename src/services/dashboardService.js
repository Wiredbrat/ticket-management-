import api from './api';
import { isMockMode } from '../config';
import { adminService } from './adminService';
import { ticketsService } from './ticketsService';
import { STATUSES } from '../constants/tickets';
import {
  normalizeAdminDashboard,
  normalizeStats,
  normalizeTicket,
} from '../utils/normalizers';

/**
 * Fallback for mock mode or older backends: derive user statistics from the
 * documented my-tickets endpoint using server-side status filters.
 */
async function getUserStats() {
  const requests = await Promise.all([
    ticketsService.getMyTickets({ page: 1, limit: 1 }),
    ...STATUSES.map((status) =>
      ticketsService.getMyTickets({ page: 1, limit: 1, status }),
    ),
  ]);

  const [all, ...byStatusResults] = requests;
  const byStatus = Object.fromEntries(
    STATUSES.map((status, index) => [status, byStatusResults[index].pagination.total]),
  );

  return normalizeStats({
    total: all.pagination.total,
    ...Object.fromEntries(
      STATUSES.map((status) => [
        status === 'IN_PROGRESS' ? 'inProgress' : status.toLowerCase(),
        byStatus[status],
      ]),
    ),
    byStatus,
  });
}

async function getDerivedUserDashboard() {
  const [stats, recent] = await Promise.all([
    getUserStats(),
    ticketsService.getMyTickets({
      page: 1,
      limit: 6,
      sortBy: 'createdAt',
      sortOrder: 'desc',
    }),
  ]);

  return { stats, recentTickets: recent.items };
}

export const dashboardService = {
  async getUserDashboard() {
    if (!isMockMode) {
      try {
        const { data } = await api.get('/dashboard/user');
        const stats = normalizeStats(data);
        const recent = data?.data?.recentTickets || data?.recentTickets || [];
        return { stats, recentTickets: recent.map(normalizeTicket).filter(Boolean) };
      } catch (error) {
        if (error?.response?.status !== 404) throw error;
      }
    }

    return getDerivedUserDashboard();
  },

  async getAdminDashboard() {
    try {
      const data = await adminService.getDashboard();
      return normalizeAdminDashboard(data);
    } catch (error) {
      // Some deployments may not expose the optional dashboard aggregate yet.
      // Derive the same contract from the documented admin ticket endpoint.
      if (error?.response?.status !== 404) throw error;

      const result = await api.get('/admin/tickets', {
        params: { page: 1, limit: 100, sortBy: 'createdAt', sortOrder: 'desc' },
      });
      return normalizeAdminDashboard({ tickets: result.data?.tickets || [] });
    }
  },
};
