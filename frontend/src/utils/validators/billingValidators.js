import { digitsOnly, INDIAN_MOBILE_RE, isValidNumber } from './validationHelpers';

export function validateBillForm({
  selectedCustomerId,
  customerName,
  customerMobile,
  customerAddress,
  cart,
  effectivePaid,
  grandTotal,
  notes,
}) {
  const errors = {};
  const itemErrors = {};

  if (!selectedCustomerId) {
    const name = String(customerName ?? '').trim();
    const mobile = digitsOnly(customerMobile);

    if (!name) {
      errors.customerName = 'Customer name is required (ग्राहकाचे नाव आवश्यक आहे).';
    } else if (name.length < 2) {
      errors.customerName = 'Customer name must be at least 2 characters.';
    }

    if (!mobile) {
      errors.customerMobile = 'WhatsApp mobile number is required.';
    } else if (!INDIAN_MOBILE_RE.test(mobile)) {
      errors.customerMobile = 'Enter a valid 10-digit Indian mobile number (starting with 6–9).';
    }

    if (String(customerAddress ?? '').trim().length > 260) {
      errors.customerAddress = 'Address cannot exceed 260 characters.';
    }
  }

  if (!cart.length) {
    errors.cart = 'Add at least one item to the bill (किमान एक वस्तू निवडा).';
  } else {
    cart.forEach((item) => {
      const rowErr = {};
      if (!isValidNumber(item.quantity) || Number(item.quantity) <= 0) {
        rowErr.quantity = 'Qty > 0';
      }
      if (!isValidNumber(item.unitPrice) || Number(item.unitPrice) <= 0) {
        rowErr.unitPrice = 'Rate > 0';
      }
      if (Object.keys(rowErr).length > 0) {
        itemErrors[item.productId] = rowErr;
      }
    });
    if (Object.keys(itemErrors).length > 0) {
      errors.itemErrors = itemErrors;
    }
  }

  if (!Number.isFinite(effectivePaid) || effectivePaid < 0) {
    errors.paidAmount = 'Paid amount cannot be negative.';
  } else if (effectivePaid > grandTotal) {
    errors.paidAmount = 'Paid amount cannot exceed Grand Total.';
  }

  if (String(notes ?? '').trim().length > 400) {
    errors.notes = 'Note cannot exceed 400 characters.';
  }

  return errors;
}

export function validatePaymentForm(amount, maxPending) {
  const errors = {};
  if (!isValidNumber(amount) || Number(amount) <= 0) {
    errors.amount = 'Enter a payment amount greater than ₹0.';
  } else if (Number(amount) > Number(maxPending)) {
    errors.amount = `Amount cannot exceed pending balance (₹${Number(maxPending).toFixed(2)}).`;
  }
  return errors;
}

export function validateDateRange(fromDate, toDate) {
  if (fromDate && toDate && fromDate > toDate) {
    return 'From date cannot be greater than To date (सुरुवातीची तारीख शेवटच्या तारखेपेक्षा मोठी असू शकत नाही).';
  }
  return '';
}
