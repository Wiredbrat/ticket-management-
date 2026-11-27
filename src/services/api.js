import axios from 'axios';

import { isMockMode } from '../config';
import mockAdapter from './mocks/adapter';

/**
 * Single Axios instance used by every API service.
 *
 * JWTs are expected to be delivered as HTTP-only cookies, so credentials are
 * always included and no token is ever read from localStorage by the app.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

api.defaults.timeout = 15000;
api.defaults.headers.common['Content-Type'] = 'application/json';

// The mock adapter is a test-only transport. It is never installed in real mode.
if (isMockMode) {
  api.defaults.adapter = mockAdapter;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = String(error?.config?.url || '');
    // /auth/me failures are handled quietly by getCurrentUser(); login and
    // registration failures must not clear an existing session.
    const isAuthAttempt =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/me');
    if (error?.response?.status === 401 && !isAuthAttempt) {
      window.dispatchEvent(
        new CustomEvent('app:unauthorized', { detail: error.response.data }),
      );
    }
    return Promise.reject(error);
  },
);

export default api;
