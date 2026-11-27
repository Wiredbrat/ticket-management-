import api from './api';
import { normalizeAuth } from '../utils/normalizers';

export const authService = {
  async login(credentials) {
    const { data } = await api.post('/auth/login', credentials);
    return normalizeAuth(data);
  },

  async register(details) {
    // Role is intentionally never submitted: the backend assigns USER.
    const { name, email, password } = details;
    const { data } = await api.post('/auth/register', { name, email, password });
    return normalizeAuth(data);
  },

  async logout() {
    const { data } = await api.post('/auth/logout');
    return data;
  },

  async getMe() {
    const { data } = await api.get('/auth/me');
    return normalizeAuth(data);
  },
};
