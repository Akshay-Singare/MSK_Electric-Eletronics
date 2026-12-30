import { digitsOnly, INDIAN_MOBILE_RE, isValidNumber } from './validationHelpers';

export function validateQuotationForm(form) {
  const errors = {};
  const itemErrors = {};

  const name = String(form.customerName ?? '').trim();
  const mobile = digitsOnly(form.customerMobile);

  if (!name) {
    errors.customerName = 'Customer name is required (ग्राहकाचे नाव आवश्यक आहे).';
  } else if (name.length < 2) {
    errors.customerName = 'Customer name must be at least 2 characters.';
  }

  if (!mobile) {
    errors.customerMobile = 'Mobile number is required.';
  } else if (!INDIAN_MOBILE_RE.test(mobile)) {
    errors.customerMobile = 'Enter a valid 10-digit Indian mobile number.';
  }

  if (String(form.customerAddress ?? '').trim().length > 260) {
    errors.customerAddress = 'Address cannot exceed 260 characters.';
  }

  if (String(form.notes ?? '').trim().length > 400) {
    errors.notes = 'Note cannot exceed 400 characters.';
  }

  if (!form.items || form.items.length === 0) {
    errors.items = 'Add at least one item to the quotation.';
  } else {
    form.items.forEach((item, index) => {
      const rowErr = {};
      if (!String(item.itemName ?? '').trim()) {
        rowErr.itemName = 'Item name required';
      }
      if (!isValidNumber(item.quantity) || Number(item.quantity) <= 0) {
        rowErr.quantity = 'Qty > 0';
      }
      if (!isValidNumber(item.unitPrice) || Number(item.unitPrice) <= 0) {
        rowErr.unitPrice = 'Rate > 0';
      }
      if (Object.keys(rowErr).length > 0) {
        itemErrors[index] = rowErr;
      }
    });
    if (Object.keys(itemErrors).length > 0) {
      errors.itemErrors = itemErrors;
    }
  }

  return errors;
}
