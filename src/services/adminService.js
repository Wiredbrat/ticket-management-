import api from './api';
import { normalizeList, normalizeSingle, normalizeUser } from '../utils/normalizers';
import { STATUSES } from '../constants/tickets';

export const adminService = {
  async getTickets(params = {}) {
    const { data } = await api.get('/admin/tickets', { params });
    return normalizeList(data, params);
  },

  async getTicket(ticketId) {
    const { data } = await api.get(`/admin/tickets/${ticketId}`);
    return normalizeSingle(data, 'ticket');
  },

  async updateStatus(ticketId, status) {
    const normalized = String(status).toUpperCase().replace(/[\s-]+/g, '_');
    if (!STATUSES.includes(normalized)) {
      throw new Error('Invalid ticket status');
    }
    const { data } = await api.patch(`/admin/tickets/${ticketId}/status`, {
      status: normalized,
    });
    return normalizeSingle(data, 'ticket');
  },

  async updatePriority(ticketId, priority) {
    const { data } = await api.patch(`/admin/tickets/${ticketId}/priority`, {
      priority: String(priority).toUpperCase(),
    });
    return normalizeSingle(data, 'ticket');
  },

  async assign(ticketId, assigneeId) {
    const { data } = await api.patch(`/admin/tickets/${ticketId}/assign`, {
      assigneeId,
    });
    return normalizeSingle(data, 'ticket');
  },

  async getDashboard() {
    const { data } = await api.get('/admin/dashboard');
    return data;
  },

  async getAdmins() {
    const { data } = await api.get('/admin/admins');
    const admins = data?.data?.admins || data?.admins || [];
    return admins.map(normalizeUser).filter(Boolean);
  },
};
