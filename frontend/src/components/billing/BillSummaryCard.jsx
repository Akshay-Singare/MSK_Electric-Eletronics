import { PAYMENT_MODES } from '../../constants/appConstants';
import { formatCurrency } from '../../utils/formatters';
import FieldError from '../FieldError';

export default function BillSummaryCard({
  itemCount,
  grandTotal,
  paymentMode,
  paidInputValue,
  effectivePaid,
  pendingAmount,
  notes,
  errors = {},
  submitting,
  onPaymentModeChange,
  onPaidAmountChange,
  onNotesChange,
}) {
  return (
    <div className="card summary-card-sticky">
      <div className="card-header">
        <h2 className="card-title">3. Bill Summary &amp; Payment</h2>
      </div>
      <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="form-group">
          <label className="form-label">Payment Mode (पेमेंट प्रकार)</label>
          <select
            className="form-select"
            value={paymentMode}
            onChange={(e) => onPaymentModeChange(e.target.value)}
          >
            {PAYMENT_MODES.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Paid Amount (जमा रक्कम ₹)</label>
          <input
            type="number"
            inputMode="decimal"
            step="0.01"
            className={`form-input ${errors.paidAmount ? 'input-invalid' : ''}`}
            value={paidInputValue}
            onChange={(e) => onPaidAmountChange(e.target.value)}
          />
          <FieldError message={errors.paidAmount} />
          {!errors.paidAmount && (
            <span className="form-hint">
              Enter less than total to record pending balance (उधार / बाकी)
            </span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">Bill Note (टीप - optional)</label>
          <input
            type="text"
            className={`form-input ${errors.notes ? 'input-invalid' : ''}`}
            placeholder="Warranty or delivery note..."
            value={notes}
            onChange={(e) => onNotesChange(e.target.value)}
          />
          <FieldError message={errors.notes} />
        </div>

        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 10 }}>
          <div className="summary-row">
            <span>Items Count</span>
            <strong>{itemCount}</strong>
          </div>
          <div className="summary-row grand">
            <span>एकूण रक्कम</span>
            <span className="font-mono">{formatCurrency(grandTotal)}</span>
          </div>
          <div className="summary-row">
            <span>जमा रक्कम (Paid)</span>
            <span className="font-mono" style={{ color: '#047857', fontWeight: 700 }}>
              {formatCurrency(effectivePaid)}
            </span>
          </div>
          <div className="summary-row">
            <span>बाकी (Pending / Udhar)</span>
            <span
              className="font-mono"
              style={{ color: pendingAmount > 0 ? '#b91c1c' : '#047857', fontWeight: 700 }}
            >
              {formatCurrency(pendingAmount)}
            </span>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-lg"
          disabled={submitting}
          style={{ width: '100%' }}
        >
          {submitting ? 'Saving Bill...' : 'Save Bill & Open Marathi Pavti'}
        </button>
      </div>
    </div>
  );
}
