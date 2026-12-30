import { useState } from 'react';
import { PAYMENT_MODES } from '../../constants/appConstants';
import { formatCurrency } from '../../utils/formatters';
import { validatePaymentForm } from '../../utils/validators';
import FieldError from '../FieldError';
import Modal from '../Modal';

export default function RecordPaymentModal({ sale, saving, onClose, onSubmit }) {
  const [amount, setAmount] = useState(String(sale?.pendingAmount ?? ''));
  const [paymentMode, setPaymentMode] = useState('CASH');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState({});

  if (!sale) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validatePaymentForm(amount, sale.pendingAmount);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit({
      amount: Number(amount),
      paymentMode,
      note: note.trim(),
    });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={`Record Payment — ${sale.billNumber}`}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="payment-form" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Payment'}
          </button>
        </>
      }
    >
      <form id="payment-form" onSubmit={handleSubmit} noValidate className="form-grid">
        <div className="form-group full">
          <div className="alert alert-warning">
            Customer: <strong>{sale.customerName}</strong> • Pending balance:{' '}
            <strong>{formatCurrency(sale.pendingAmount)}</strong>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Amount Received (जमा रक्कम ₹) *</label>
          <input
            type="number"
            step="0.01"
            className={`form-input ${errors.amount ? 'input-invalid' : ''}`}
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              if (errors.amount) setErrors({});
            }}
          />
          <FieldError message={errors.amount} />
        </div>

        <div className="form-group">
          <label className="form-label">Payment Mode</label>
          <select
            className="form-select"
            value={paymentMode}
            onChange={(e) => setPaymentMode(e.target.value)}
          >
            {PAYMENT_MODES.filter((m) => m.value !== 'CREDIT').map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group full">
          <label className="form-label">Note (optional)</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g. Received via GPay"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      </form>
    </Modal>
  );
}
