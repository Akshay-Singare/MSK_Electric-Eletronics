import { digitsOnly, INDIAN_MOBILE_RE } from './validationHelpers';

export function validateCustomerForm(form) {
  const errors = {};
  const name = String(form.name ?? '').trim();
  const mobile = digitsOnly(form.mobile);
  const address = String(form.address ?? '').trim();
  const notes = String(form.notes ?? '').trim();

  if (!name) {
    errors.name = 'Customer name is required (ग्राहकाचे नाव आवश्यक आहे).';
  } else if (name.length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  } else if (name.length > 140) {
    errors.name = 'Name cannot exceed 140 characters.';
  }

  if (!mobile) {
    errors.mobile = 'Mobile number is required (मोबाईल नंबर आवश्यक आहे).';
  } else if (!INDIAN_MOBILE_RE.test(mobile)) {
    errors.mobile = 'Enter a valid 10-digit Indian mobile number (starting with 6–9).';
  }

  if (address.length > 260) {
    errors.address = 'Address cannot exceed 260 characters.';
  }

  if (notes.length > 300) {
    errors.notes = 'Notes cannot exceed 300 characters.';
  }

  return errors;
}
