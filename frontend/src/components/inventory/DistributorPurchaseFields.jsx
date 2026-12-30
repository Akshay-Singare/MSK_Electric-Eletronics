import { PAYMENT_MODES } from '../../constants/appConstants';
import { formatCurrency } from '../../utils/formatters';
import DistributorSearchPicker from '../common/DistributorSearchPicker';
import FieldError from '../FieldError';

export default function DistributorPurchaseFields({
  selectedDistributor,
  paidAmount,
  paymentMode,
  purchaseTotal = 0,
  paidAmountError,
  showPaymentFields = true,
  onSelectDistributor,
  onClearDistributor,
  onChange,
}) {
  const paidNum = paidAmount !== '' ? Number(paidAmount) : 0;
  const remainingPreview = Math.max(
    0,
    Number(purchaseTotal || 0) - (Number.isFinite(paidNum) ? paidNum : 0)
  );

  return (
    <>
      <div className="form-group full">
        <label className="form-label">Distributor / Supplier (वितरक - optional)</label>
        <DistributorSearchPicker
          selectedDistributor={selectedDistributor}
          onSelect={onSelectDistributor}
          onClear={onClearDistributor}
        />
        {selectedDistributor && showPaymentFields && Number(purchaseTotal) <= 0 && (
          <span className="form-hint">
            Enter quantity &amp; purchase price above to record stock purchased from{' '}
            <strong>{selectedDistributor.name}</strong>.
          </span>
        )}
      </div>

      {showPaymentFields && selectedDistributor && (
        <>
          <div className="form-group">
            <label className="form-label">Amount Paid Now (दिलेली रक्कम ₹)</label>
            <input
              type="number"
              step="0.01"
              className={`form-input ${paidAmountError ? 'input-invalid' : ''}`}
              placeholder="0.00 (leave blank for pending)"
              value={paidAmount}
              onChange={(e) => onChange('paidAmount', e.target.value)}
            />
            <FieldError message={paidAmountError} />
          </div>

          <div className="form-group">
            <label className="form-label">Payment Mode</label>
            <select
              className="form-select"
              value={paymentMode}
              onChange={(e) => onChange('paymentMode', e.target.value)}
            >
              {PAYMENT_MODES.filter((m) => m.value !== 'CREDIT').map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          {Number(purchaseTotal) > 0 && (
            <div className="form-group full">
              <div
                className="summary-row"
                style={{
                  fontSize: 13,
                  background: '#f8fafc',
                  border: '1px solid var(--border-color)',
                  borderRadius: 8,
                  padding: '8px 12px',
                }}
              >
                <span>
                  Purchase Total:{' '}
                  <strong className="font-mono">{formatCurrency(purchaseTotal)}</strong>
                </span>
                <span>
                  Remaining to {selectedDistributor.name}:{' '}
                  <strong
                    className="font-mono"
                    style={{ color: remainingPreview > 0 ? '#b91c1c' : '#047857' }}
                  >
                    {formatCurrency(remainingPreview)}
                  </strong>
                </span>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
