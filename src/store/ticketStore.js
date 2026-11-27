import { create } from 'zustand';

import { adminService } from '../services/adminService';
import { ticketsService } from '../services/ticketsService';
import { DEFAULT_TICKET_FILTERS } from '../constants/tickets';

const initialState = {
  tickets: [],
  selectedTicket: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  },
  filters: { ...DEFAULT_TICKET_FILTERS },
  loading: false,
  detailLoading: false,
  error: null,
  scope: 'user',
};

export const useTicketStore = create((set, get) => ({
  ...initialState,

  setFilters: (updates) =>
    set((state) => ({
      filters: { ...state.filters, ...updates },
    })),

  resetFilters: () => set({ filters: { ...DEFAULT_TICKET_FILTERS } }),

  fetchTickets: async (params = {}, scope = get().scope) => {
    set({ loading: true, error: null, scope });
    try {
      const service = scope === 'admin' ? adminService : ticketsService;
      const result =
        scope === 'admin'
          ? await service.getTickets(params)
          : await service.getMyTickets(params);
      set({
        tickets: result.items,
        pagination: result.pagination,
        filters: { ...get().filters, ...params },
        loading: false,
      });
      return result;
    } catch (error) {
      set({ error, loading: false });
      throw error;
    }
  },

  fetchTicket: async (ticketId, scope = get().scope) => {
    set({ detailLoading: true, error: null });
    try {
      const service = scope === 'admin' ? adminService : ticketsService;
      const ticket =
        scope === 'admin'
          ? await service.getTicket(ticketId)
          : await service.getById(ticketId);
      set({ selectedTicket: ticket, detailLoading: false });
      return ticket;
    } catch (error) {
      set({ detailLoading: false, error });
      throw error;
    }
  },

  setSelectedTicket: (ticket) => set({ selectedTicket: ticket }),

  createTicket: async (payload) => {
    const ticket = await ticketsService.create(payload);
    return ticket;
  },

  updateTicket: async (ticketId, payload) => {
    const updated = await ticketsService.update(ticketId, payload);
    set((state) => ({
      selectedTicket:
        state.selectedTicket?.id === ticketId ? updated : state.selectedTicket,
      tickets: state.tickets.map((ticket) =>
        ticket.id === ticketId ? updated : ticket,
      ),
    }));
    return updated;
  },

  deleteTicket: async (ticketId) => {
    await ticketsService.remove(ticketId);
    set((state) => ({
      tickets: state.tickets.filter((ticket) => ticket.id !== ticketId),
      selectedTicket:
        state.selectedTicket?.id === ticketId ? null : state.selectedTicket,
    }));
  },

  clearError: () => set({ error: null }),
  reset: () => set({ ...initialState, filters: { ...DEFAULT_TICKET_FILTERS } }),
}));
