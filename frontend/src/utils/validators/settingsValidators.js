import { digitsOnly } from './validationHelpers';

export function validateShopSettingsForm(form) {
  const errors = {};
  const shopName = String(form.shopName ?? '').trim();
  const phoneText = String(form.phone ?? '').trim();

  if (!shopName) {
    errors.shopName = 'Shop name is required.';
  } else if (shopName.length < 2) {
    errors.shopName = 'Shop name must be at least 2 characters.';
  } else if (shopName.length > 160) {
    errors.shopName = 'Shop name cannot exceed 160 characters.';
  }

  if (phoneText) {
    const parts = phoneText.split(',').map((p) => digitsOnly(p));
    if (parts.some((p) => p.length !== 10)) {
      errors.phone = 'Each contact number must be 10 digits (separate multiple with commas).';
    }
  }

  if (String(form.address ?? '').trim().length > 300) {
    errors.address = 'Address cannot exceed 300 characters.';
  }

  if (String(form.footerMessageMarathi ?? '').trim().length > 400) {
    errors.footerMessageMarathi = 'Footer message cannot exceed 400 characters.';
  }

  return errors;
}
