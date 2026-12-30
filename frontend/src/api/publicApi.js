import { apiRequest } from './httpClient';

export const publicApi = {
  getBillByToken: (token) => apiRequest(`/public/bills/${encodeURIComponent(token)}`),
  getQuotationByToken: (token) => apiRequest(`/public/quotations/${encodeURIComponent(token)}`),
};
