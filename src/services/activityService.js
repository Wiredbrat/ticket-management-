import api from './api';
import { normalizeActivities } from '../utils/normalizers';

export const activityService = {
  async list(ticketId) {
    const { data } = await api.get(`/tickets/${ticketId}/activity`);
    return normalizeActivities(data);
  },
};
