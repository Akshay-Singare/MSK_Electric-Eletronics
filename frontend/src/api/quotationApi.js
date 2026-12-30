import { apiRequest } from './httpClient';

export const quotationApi = {
  getAll: (query = '') => {
    const qs = query ? `?query=${encodeURIComponent(query)}` : '';
    return apiRequest(`/quotations${qs}`);
  },
  getPaged: ({ query = '', page = 0, size = 20 } = {}) => {
    const params = new URLSearchParams();
    if (query) params.set('query', query);
    params.set('page', String(page));
    params.set('size', String(size));
    return apiRequest(`/quotations/paged?${params.toString()}`);
  },
  create: (payload) => apiRequest('/quotations', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/quotations/${id}`, { method: 'PUT', body: payload }),
  markConverted: (id, billNumber) =>
    apiRequest(`/quotations/${id}/mark-converted?billNumber=${encodeURIComponent(billNumber)}`, {
      method: 'PATCH',
    }),
  remove: (id) => apiRequest(`/quotations/${id}`, { method: 'DELETE' }),
};
