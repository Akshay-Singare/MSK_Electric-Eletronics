export const PAYMENT_MODE_CARDS = [
  {
    key: 'CASH',
    label: 'Cash (रोख)',
    shortLabel: 'Cash',
    color: '#047857',
    bg: '#ecfdf5',
    border: '#a7f3d0',
  },
  {
    key: 'UPI',
    label: 'UPI / Online (ऑनलाईन)',
    shortLabel: 'UPI / Online',
    color: '#1d4ed8',
    bg: '#eff6ff',
    border: '#bfdbfe',
  },
  {
    key: 'CARD',
    label: 'Card (कार्ड)',
    shortLabel: 'Card',
    color: '#7c3aed',
    bg: '#f5f3ff',
    border: '#ddd6fe',
  },
  {
    key: 'OTHER',
    label: 'Other (इतर)',
    shortLabel: 'Other',
    color: '#0f766e',
    bg: '#f0fdfa',
    border: '#99f6e4',
  },
  {
    key: 'CREDIT',
    label: 'Credit / Pending (उधार / बाकी)',
    shortLabel: 'Pending',
    color: '#b91c1c',
    bg: '#fef2f2',
    border: '#fecaca',
  },
];

export const PAYMENT_CUSTOMER_FILTERS = [
  { key: 'ALL', label: 'All (सर्व)' },
  { key: 'CASH', label: 'Cash (रोख)' },
  { key: 'UPI', label: 'UPI / Online' },
  { key: 'CARD', label: 'Card (कार्ड)' },
  { key: 'OTHER', label: 'Other (इतर)' },
  { key: 'CREDIT', label: 'Pending (बाकी)' },
];
