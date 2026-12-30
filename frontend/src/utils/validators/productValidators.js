import { isValidNumber } from './validationHelpers';

export function validateProductForm(form, isEditing = false) {
  const errors = {};
  const name = String(form.name ?? '').trim();
  const brand = String(form.brand ?? '').trim();
  const notes = String(form.notes ?? '').trim();

  if (!name) {
    errors.name = 'Item name is required (वस्तूचे नाव आवश्यक आहे).';
  } else if (name.length < 2) {
    errors.name = 'Item name must be at least 2 characters.';
  } else if (name.length > 160) {
    errors.name = 'Item name cannot exceed 160 characters.';
  }

  if (brand.length > 80) {
    errors.brand = 'Brand name cannot exceed 80 characters.';
  }

  if (!isValidNumber(form.lowStockThreshold) || Number(form.lowStockThreshold) < 0) {
    errors.lowStockThreshold = 'Enter 0 or a positive number.';
  }

  if (!isValidNumber(form.purchasePrice) || Number(form.purchasePrice) <= 0) {
    errors.purchasePrice = 'Purchase price must be greater than ₹0.';
  }

  if (!isValidNumber(form.sellingPrice) || Number(form.sellingPrice) <= 0) {
    errors.sellingPrice = 'Selling price must be greater than ₹0.';
  }

  if (!isValidNumber(form.stockQty)) {
    errors.stockQty = 'Enter a valid stock quantity.';
  } else if (!isEditing && Number(form.stockQty) < 0) {
    errors.stockQty = 'Opening stock cannot be negative.';
  }

  if (notes.length > 300) {
    errors.notes = 'Notes cannot exceed 300 characters.';
  }

  return errors;
}

export function validateRestockForm(form) {
  const errors = {};

  if (!isValidNumber(form.quantity) || Number(form.quantity) <= 0) {
    errors.quantity = 'Enter a quantity greater than 0.';
  }

  if (!isValidNumber(form.purchasePrice) || Number(form.purchasePrice) <= 0) {
    errors.purchasePrice = 'Purchase price must be greater than ₹0.';
  }

  if (String(form.referenceNo ?? '').trim().length > 80) {
    errors.referenceNo = 'Bill number cannot exceed 80 characters.';
  }

  if (String(form.note ?? '').trim().length > 300) {
    errors.note = 'Note cannot exceed 300 characters.';
  }

  return errors;
}

export function validateDistributorPurchasePayment(form, purchaseTotal) {
  if (!form.distributorId || form.paidAmount === '' || form.paidAmount === null || form.paidAmount === undefined) {
    return '';
  }
  if (!isValidNumber(form.paidAmount) || Number(form.paidAmount) < 0) {
    return 'Paid amount cannot be negative.';
  }
  if (Number(form.paidAmount) > purchaseTotal) {
    return `Paid amount cannot exceed ₹${Number(purchaseTotal).toFixed(2)}.`;
  }
  return '';
}
