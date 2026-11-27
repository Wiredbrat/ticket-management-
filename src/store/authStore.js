import { create } from 'zustand';

import { authService } from '../services/authService';

export const useAuthStore = create((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  setUser: (user) =>
    set({
      user: user || null,
      isAuthenticated: Boolean(user),
      isLoading: false,
      error: null,
    }),

  clearSession: () =>
    set({ user: null, isAuthenticated: false, isLoading: false, error: null }),

  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const user = await authService.login(credentials);
      set({ user, isAuthenticated: true, isLoading: false });
      return user;
    } catch (error) {
      set({ isLoading: false, error });
      throw error;
    }
  },

  register: async (details) => {
    set({ isLoading: true, error: null });
    try {
      const user = await authService.register(details);
      set({ user, isAuthenticated: true, isLoading: false });
      return user;
    } catch (error) {
      set({ isLoading: false, error });
      throw error;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await authService.logout();
    } finally {
      // Always clear local auth state, even if the network request fails.
      get().clearSession();
    }
  },

  getCurrentUser: async () => {
    set({ isLoading: true });
    try {
      const user = await authService.getMe();
      set({ user, isAuthenticated: true, isLoading: false });
      return user;
    } catch (error) {
      set({ user: null, isAuthenticated: false, isLoading: false });
      return null;
    }
  },
}));
