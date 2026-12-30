import { apiRequest } from './httpClient';

export const customerApi = {
  getAll: (query = '', pendingOnly = false) => {
    const params = new URLSearchParams();
    if (query) params.set('query', query);
    if (pendingOnly) params.set('pendingOnly', 'true');
    const qs = params.toString();
    return apiRequest(`/customers${qs ? `?${qs}` : ''}`);
  },
  getPaged: ({ query = '', pendingOnly = false, page = 0, size = 20 } = {}) => {
    const params = new URLSearchParams();
    if (query) params.set('query', query);
    if (pendingOnly) params.set('pendingOnly', 'true');
    params.set('page', String(page));
    params.set('size', String(size));
    return apiRequest(`/customers/paged?${params.toString()}`);
  },
  findByMobile: (mobile) => {
    const digits = String(mobile || '').replace(/\D/g, '');
    return apiRequest(`/customers/by-mobile/${digits}`);
  },
  getSales: (customerId) => apiRequest(`/customers/${customerId}/sales`),
  create: (payload) => apiRequest('/customers', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/customers/${id}`, { method: 'PUT', body: payload }),
};
