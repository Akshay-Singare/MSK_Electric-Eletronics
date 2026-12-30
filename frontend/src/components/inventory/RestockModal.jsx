import { useState } from 'react';
import { formatCurrency, formatQty } from '../../utils/formatters';
import { validateDistributorPurchasePayment, validateRestockForm } from '../../utils/validators';
import FieldError from '../FieldError';
import Modal from '../Modal';
import DistributorPurchaseFields from './DistributorPurchaseFields';

export default function RestockModal({ product, saving, onClose, onConfirm }) {
  const [form, setForm] = useState({
    quantity: '',
    purchasePrice: String(product?.purchasePrice ?? ''),
    referenceNo: '',
    note: '',
    distributorId: product?.distributorId ? String(product.distributorId) : '',
    paidAmount: '',
    paymentMode: 'CASH',
  });
  const [selectedDistributor, setSelectedDistributor] = useState(() =>
    product?.distributorId
      ? { id: product.distributorId, name: product.distributorName || 'Linked Distributor' }
      : null
  );
  const [errors, setErrors] = useState({});

  if (!product) return null;

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const expensePreview = Number(form.quantity || 0) * Number(form.purchasePrice || 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateRestockForm(form);
    const paidErr = validateDistributorPurchasePayment(form, expensePreview);
    if (paidErr) validationErrors.paidAmount = paidErr;
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onConfirm({
      quantity: Number(form.quantity),
      purchasePrice: Number(form.purchasePrice),
      referenceNo: form.referenceNo.trim(),
      note: form.note.trim(),
      distributorId: form.distributorId ? Number(form.distributorId) : null,
      paidAmount: form.distributorId && form.paidAmount !== '' ? Number(form.paidAmount) : null,
      paymentMode: form.distributorId ? form.paymentMode : null,
    });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={`Add Stock Expense — ${product.name}`}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="restock-form" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Stock & Expense'}
          </button>
        </>
      }
    >
      <form id="restock-form" onSubmit={handleSubmit} noValidate className="form-grid">
        <div className="form-group full">
          <div className="alert alert-info">
            Current stock:{' '}
            <strong>
              {formatQty(product.stockQty)} {product.unit}
            </strong>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Quantity to Add ({product.unit}) *</label>
          <input
            type="number"
            step="0.001"
            className={`form-input ${errors.quantity ? 'input-invalid' : ''}`}
            placeholder="e.g. 20"
            value={form.quantity}
            onChange={(e) => updateField('quantity', e.target.value)}
          />
          <FieldError message={errors.quantity} />
        </div>

        <div className="form-group">
          <label className="form-label">Purchase Price per {product.unit} (₹) *</label>
          <input
            type="number"
            step="0.01"
            className={`form-input ${errors.purchasePrice ? 'input-invalid' : ''}`}
            value={form.purchasePrice}
            onChange={(e) => updateField('purchasePrice', e.target.value)}
          />
          <FieldError message={errors.purchasePrice} />
        </div>

        <DistributorPurchaseFields
          selectedDistributor={selectedDistributor}
          paidAmount={form.paidAmount}
          paymentMode={form.paymentMode}
          purchaseTotal={expensePreview}
          paidAmountError={errors.paidAmount}
          onSelectDistributor={(d) => {
            setSelectedDistributor(d);
            updateField('distributorId', String(d.id));
          }}
          onClearDistributor={() => {
            setSelectedDistributor(null);
            updateField('distributorId', '');
            updateField('paidAmount', '');
          }}
          onChange={updateField}
        />

        <div className="form-group">
          <label className="form-label">Supplier Bill No. (optional)</label>
          <input
            type="text"
            className={`form-input ${errors.referenceNo ? 'input-invalid' : ''}`}
            placeholder="e.g. INV-402"
            value={form.referenceNo}
            onChange={(e) => updateField('referenceNo', e.target.value)}
          />
          <FieldError message={errors.referenceNo} />
        </div>

        <div className="form-group">
          <label className="form-label">Note (optional)</label>
          <input
            type="text"
            className={`form-input ${errors.note ? 'input-invalid' : ''}`}
            placeholder="Wholesale purchase"
            value={form.note}
            onChange={(e) => updateField('note', e.target.value)}
          />
          <FieldError message={errors.note} />
        </div>

        <div className="form-group full">
          <div className="summary-row grand" style={{ fontSize: 15 }}>
            <span>Stock Purchase Expense (खरेदी खर्च):</span>
            <span className="font-mono">{formatCurrency(expensePreview)}</span>
          </div>
          <div className="form-hint">
            New stock level will be{' '}
            <strong>
              {formatQty(Number(product.stockQty) + Number(form.quantity || 0))} {product.unit}
            </strong>
          </div>
        </div>
      </form>
    </Modal>
  );
}
