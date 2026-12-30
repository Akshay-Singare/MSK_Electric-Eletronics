import { apiRequest } from './httpClient';

export const authApi = {
  login: (username, password) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: { username, password },
    }),
  me: () => apiRequest('/auth/me'),
  updateProfile: (payload) =>
    apiRequest('/auth/profile', {
      method: 'PUT',
      body: payload,
    }),
  changePassword: (payload) =>
    apiRequest('/auth/change-password', {
      method: 'PUT',
      body: payload,
    }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
};
