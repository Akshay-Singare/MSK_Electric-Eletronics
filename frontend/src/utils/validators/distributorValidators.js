import { GST_RE, INDIAN_MOBILE_RE, isValidNumber } from './validationHelpers';

export function validateDistributorForm(form) {
  const errors = {};
  const name = String(form.name ?? '').trim();
  const phone = String(form.phone ?? '').trim();
  const gst = String(form.gstNumber ?? '').trim().toUpperCase();

  if (!name) {
    errors.name = 'Distributor name is required (वितरकाचे नाव आवश्यक आहे).';
  } else if (name.length < 2) {
    errors.name = 'Distributor name must be at least 2 characters.';
  } else if (name.length > 140) {
    errors.name = 'Distributor name cannot exceed 140 characters.';
  }

  if (phone && !INDIAN_MOBILE_RE.test(phone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number (starts with 6–9).';
  }

  if (gst && !GST_RE.test(gst)) {
    errors.gstNumber = 'Enter a valid 15-character GST number (e.g. 27ABCDE1234F1Z5).';
  }

  if (String(form.address ?? '').trim().length > 300) {
    errors.address = 'Address cannot exceed 300 characters.';
  }

  if (String(form.notes ?? '').trim().length > 300) {
    errors.notes = 'Notes cannot exceed 300 characters.';
  }

  return errors;
}

export function validateDistributorPaymentForm(form) {
  const errors = {};

  if (!isValidNumber(form.amount) || Number(form.amount) <= 0) {
    errors.amount = 'Enter a payment amount greater than ₹0.';
  }

  if (String(form.referenceNo ?? '').trim().length > 80) {
    errors.referenceNo = 'Reference / bill number cannot exceed 80 characters.';
  }

  if (String(form.note ?? '').trim().length > 260) {
    errors.note = 'Note cannot exceed 260 characters.';
  }

  return errors;
}
