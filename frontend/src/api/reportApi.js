import { apiRequest } from './httpClient';

export const reportApi = {
  getReport: ({ period = 'DAILY', from = '', to = '' } = {}) => {
    const params = new URLSearchParams();
    params.set('period', period);
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    return apiRequest(`/reports?${params.toString()}`);
  },
};
