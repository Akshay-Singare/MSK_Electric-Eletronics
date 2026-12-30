import { apiRequest } from './httpClient';

export const productApi = {
  getPublic: (limit = 8) => apiRequest(`/public/products?limit=${limit}`),
  getAll: (query = '', categoryId = '', stockStatus = '') => {
    const params = new URLSearchParams();
    if (query) params.set('query', query);
    if (categoryId) params.set('categoryId', categoryId);
    if (stockStatus) params.set('stockStatus', stockStatus);
    const qs = params.toString();
    return apiRequest(`/products${qs ? `?${qs}` : ''}`);
  },
  getPaged: ({ query = '', categoryId = '', stockStatus = '', page = 0, size = 20 } = {}) => {
    const params = new URLSearchParams();
    if (query) params.set('query', query);
    if (categoryId) params.set('categoryId', categoryId);
    if (stockStatus) params.set('stockStatus', stockStatus);
    params.set('page', String(page));
    params.set('size', String(size));
    return apiRequest(`/products/paged?${params.toString()}`);
  },
  search: (query = '', categoryId = '', limit = 15) => {
    const params = new URLSearchParams();
    if (query) params.set('query', query);
    if (categoryId) params.set('categoryId', categoryId);
    params.set('limit', String(limit));
    return apiRequest(`/products/search?${params.toString()}`);
  },
  getByIds: (ids = []) => {
    if (!ids.length) return Promise.resolve([]);
    return apiRequest(`/products/by-ids?ids=${ids.join(',')}`);
  },
  getTransactions: (productId = null, type = '') => {
    const params = new URLSearchParams();
    if (productId) params.set('productId', productId);
    if (type) params.set('type', type);
    const qs = params.toString();
    return apiRequest(`/products/transactions${qs ? `?${qs}` : ''}`);
  },
  getTransactionsPaged: ({ productId = null, type = '', page = 0, size = 20 } = {}) => {
    const params = new URLSearchParams();
    if (productId) params.set('productId', String(productId));
    if (type) params.set('type', type);
    params.set('page', String(page));
    params.set('size', String(size));
    return apiRequest(`/products/transactions/paged?${params.toString()}`);
  },
  create: (payload) => apiRequest('/products', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/products/${id}`, { method: 'PUT', body: payload }),
  restock: (id, payload) => apiRequest(`/products/${id}/restock`, { method: 'POST', body: payload }),
  remove: (id) => apiRequest(`/products/${id}`, { method: 'DELETE' }),
};
