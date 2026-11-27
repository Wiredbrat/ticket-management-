import api from './api';
import { normalizeComments } from '../utils/normalizers';

export const commentsService = {
  async list(ticketId) {
    const { data } = await api.get(`/tickets/${ticketId}/comments`);
    return normalizeComments(data);
  },

  async add(ticketId, payload) {
    const { data } = await api.post(`/tickets/${ticketId}/comments`, payload);
    const source = data?.data || data || {};
    const comment = source.comment || source;
    return normalizeComments([comment])[0];
  },
};
