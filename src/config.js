export const isMockMode =
  String(import.meta.env.VITE_USE_MOCKS || '').trim().toLowerCase() === 'true';

export const apiBaseUrl = import.meta.env.VITE_API_URL || '';

export const appName = 'HelpDesk';
