import { apiRequest } from './httpClient';

export const settingsApi = {
  get: () => apiRequest('/settings'),
  update: (payload) => apiRequest('/settings', { method: 'PUT', body: payload }),
};
