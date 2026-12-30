import { useState } from 'react';
import { PAYMENT_MODES } from '../../constants/appConstants';
import { formatCurrency } from '../../utils/formatters';
import { validateDistributorPaymentForm } from '../../utils/validators';
import FieldError from '../FieldError';
import Modal from '../Modal';

export default function DistributorPaymentModal({ distributor, saving, onClose, onSubmit }) {
  const [form, setForm] = useState({
    amount: Number(distributor?.remainingBalance) > 0 ? String(distributor.remainingBalance) : '',
    paymentMode: 'CASH',
    referenceNo: '',
    note: '',
  });
  const [errors, setErrors] = useState({});

  if (!distributor) return null;

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateDistributorPaymentForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit({
      amount: Number(form.amount),
      paymentMode: form.paymentMode,
      referenceNo: form.referenceNo.trim(),
      note: form.note.trim(),
    });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={`Pay Distributor — ${distributor.name}`}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            form="distributor-payment-form"
            className="btn btn-primary"
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Payment'}
          </button>
        </>
      }
    >
      <form id="distributor-payment-form" onSubmit={handleSubmit} noValidate className="form-grid">
        <div className="form-group full">
          <div className="alert alert-warning">
            Total Stock Got: <strong>{formatCurrency(distributor.totalPurchased)}</strong> • Paid:{' '}
            <strong>{formatCurrency(distributor.totalPaid)}</strong> • Remaining:{' '}
            <strong>{formatCurrency(distributor.remainingBalance)}</strong>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Amount Paid (दिलेली रक्कम ₹) *</label>
          <input
            type="number"
            step="0.01"
            className={`form-input ${errors.amount ? 'input-invalid' : ''}`}
            placeholder="0.00"
            value={form.amount}
            onChange={(e) => updateField('amount', e.target.value)}
          />
          <FieldError message={errors.amount} />
        </div>

        <div className="form-group">
          <label className="form-label">Payment Mode</label>
          <select
            className="form-select"
            value={form.paymentMode}
            onChange={(e) => updateField('paymentMode', e.target.value)}
          >
            {PAYMENT_MODES.filter((m) => m.value !== 'CREDIT').map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Ref / Bill No. (optional)</label>
          <input
            type="text"
            className={`form-input ${errors.referenceNo ? 'input-invalid' : ''}`}
            placeholder="e.g. UPI ref or INV-102"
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
            placeholder="e.g. Paid via PhonePe"
            value={form.note}
            onChange={(e) => updateField('note', e.target.value)}
          />
          <FieldError message={errors.note} />
        </div>
      </form>
    </Modal>
  );
}
