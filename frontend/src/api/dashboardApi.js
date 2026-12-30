import { apiRequest } from './httpClient';

export const dashboardApi = {
  getSummary: () => apiRequest('/dashboard'),
};
