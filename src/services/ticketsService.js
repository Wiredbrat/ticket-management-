import api from './api';
import { normalizeList, normalizeSingle } from '../utils/normalizers';

export const ticketsService = {
  async create(payload) {
    const { data } = await api.post('/tickets', payload);
    return normalizeSingle(data, 'ticket');
  },

  async getMyTickets(params = {}) {
    const { data } = await api.get('/tickets/my-tickets', { params });
    return normalizeList(data, params);
  },

  async getById(ticketId) {
    const { data } = await api.get(`/tickets/${ticketId}`);
    return normalizeSingle(data, 'ticket');
  },

  async update(ticketId, payload) {
    const { data } = await api.patch(`/tickets/${ticketId}`, payload);
    return normalizeSingle(data, 'ticket');
  },

  async remove(ticketId) {
    const { data } = await api.delete(`/tickets/${ticketId}`);
    return data;
  },
};
