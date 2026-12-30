export const INDIAN_MOBILE_RE = /^[6-9]\d{9}$/;
export const GST_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const USERNAME_RE = /^[a-zA-Z0-9._-]+$/;

export function digitsOnly(value) {
  return String(value ?? '').replace(/\D/g, '');
}

export function isValidNumber(value) {
  if (value === '' || value === null || value === undefined) return false;
  const num = Number(value);
  return Number.isFinite(num);
}
