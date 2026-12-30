import { apiRequest } from './httpClient';

export const categoryApi = {
  getAll: () => apiRequest('/categories'),
  create: (payload) => apiRequest('/categories', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/categories/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => apiRequest(`/categories/${id}`, { method: 'DELETE' }),
};
