import { apiRequest } from './httpClient';

export const distributorApi = {
  getAll: ({ query = '', pendingOnly = false } = {}) => {
    const params = new URLSearchParams();
    if (query) params.set('query', query);
    if (pendingOnly) params.set('pendingOnly', 'true');
    const qs = params.toString();
    return apiRequest(`/distributors${qs ? `?${qs}` : ''}`);
  },
  getPaged: ({ query = '', pendingOnly = false, page = 0, size = 20 } = {}) => {
    const params = new URLSearchParams();
    if (query) params.set('query', query);
    if (pendingOnly) params.set('pendingOnly', 'true');
    params.set('page', String(page));
    params.set('size', String(size));
    return apiRequest(`/distributors/paged?${params.toString()}`);
  },
  search: (query = '', limit = 15) => {
    const params = new URLSearchParams();
    if (query) params.set('query', query);
    params.set('limit', String(limit));
    return apiRequest(`/distributors/search?${params.toString()}`);
  },
  getLedger: (id) => apiRequest(`/distributors/${id}/ledger`),
  create: (payload) => apiRequest('/distributors', { method: 'POST', body: payload }),
  update: (id, payload) =>
    apiRequest(`/distributors/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => apiRequest(`/distributors/${id}`, { method: 'DELETE' }),
  recordPayment: (id, payload) =>
    apiRequest(`/distributors/${id}/payments`, { method: 'POST', body: payload }),
};
