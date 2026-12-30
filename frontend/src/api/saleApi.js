import { apiRequest } from './httpClient';

export const saleApi = {
  getAll: ({ query = '', pendingOnly = false, fromDate = '', toDate = '', paymentMode = '' } = {}) => {
    const params = new URLSearchParams();
    if (query) params.set('query', query);
    if (pendingOnly) params.set('pendingOnly', 'true');
    if (fromDate) params.set('fromDate', fromDate);
    if (toDate) params.set('toDate', toDate);
    if (paymentMode) params.set('paymentMode', paymentMode);
    const qs = params.toString();
    return apiRequest(`/sales${qs ? `?${qs}` : ''}`);
  },
  getPaged: ({
    query = '',
    pendingOnly = false,
    fromDate = '',
    toDate = '',
    paymentMode = '',
    page = 0,
    size = 20,
  } = {}) => {
    const params = new URLSearchParams();
    if (query) params.set('query', query);
    if (pendingOnly) params.set('pendingOnly', 'true');
    if (fromDate) params.set('fromDate', fromDate);
    if (toDate) params.set('toDate', toDate);
    if (paymentMode) params.set('paymentMode', paymentMode);
    params.set('page', String(page));
    params.set('size', String(size));
    return apiRequest(`/sales/paged?${params.toString()}`);
  },
  create: (payload) => apiRequest('/sales', { method: 'POST', body: payload }),
  recordPayment: (saleId, payload) =>
    apiRequest(`/sales/${saleId}/payments`, { method: 'POST', body: payload }),
};
