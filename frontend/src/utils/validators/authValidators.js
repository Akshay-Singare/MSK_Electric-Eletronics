import { digitsOnly, EMAIL_RE, INDIAN_MOBILE_RE, USERNAME_RE } from './validationHelpers';

export function validateLoginForm(username, password) {
  const errors = {};
  if (!String(username ?? '').trim()) {
    errors.username = 'Username is required.';
  }
  if (!password) {
    errors.password = 'Password is required.';
  }
  return errors;
}

export function validateAdminProfileForm(form) {
  const errors = {};
  const username = String(form.username ?? '').trim();
  const phone = digitsOnly(form.phone);
  const email = String(form.email ?? '').trim();

  if (!username) {
    errors.username = 'Username is required.';
  } else if (username.length < 3) {
    errors.username = 'Username must be at least 3 characters.';
  } else if (!USERNAME_RE.test(username)) {
    errors.username = 'Use only letters, numbers, dot, underscore, or hyphen.';
  }

  if (String(form.fullName ?? '').trim().length > 120) {
    errors.fullName = 'Full name cannot exceed 120 characters.';
  }

  if (String(form.phone ?? '').trim() && !INDIAN_MOBILE_RE.test(phone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  }

  if (email && !EMAIL_RE.test(email)) {
    errors.email = 'Enter a valid email address.';
  }

  return errors;
}

export function validateChangePasswordForm(form) {
  const errors = {};

  if (!form.currentPassword) {
    errors.currentPassword = 'Current password is required.';
  }

  if (!form.newPassword) {
    errors.newPassword = 'New password is required.';
  } else if (form.newPassword.length < 6) {
    errors.newPassword = 'New password must be at least 6 characters.';
  } else if (form.newPassword === form.currentPassword) {
    errors.newPassword = 'New password must be different from current password.';
  }

  if (!form.confirmPassword) {
    errors.confirmPassword = 'Please confirm your new password.';
  } else if (form.newPassword !== form.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}
