import { PAYMENT_MODE_CARDS } from '../../constants/paymentConstants';
import { formatCurrency } from '../../utils/formatters';

const VALUE_KEYS = {
  CASH: 'cash',
  UPI: 'upi',
  CARD: 'card',
  OTHER: 'other',
  CREDIT: 'creditPending',
};

export default function PaymentBreakdownCard({
  paymentBreakdown,
  selectedMethod = 'ALL',
  onSelectMethod,
}) {
  if (!paymentBreakdown) return null;

  return (
    <div className="card" style={{ marginBottom: 18 }}>
      <div className="card-header">
        <div>
          <h2 className="card-title">Payment Mode Breakdown (पेमेंट प्रकारानुसार रक्कम)</h2>
          <div className="muted-sub">
            Click <strong>Customers</strong> on any payment type to view customers who paid using that method.
          </div>
        </div>
      </div>
      <div className="card-body payment-grid">
        {PAYMENT_MODE_CARDS.map((item) => {
          const isSelected = selectedMethod === item.key;
          const amount = paymentBreakdown[VALUE_KEYS[item.key]];

          return (
            <div
              key={item.key}
              className="payment-tile"
              style={{
                background: item.bg,
                border: `${isSelected ? 2 : 1}px solid ${isSelected ? item.color : item.border}`,
              }}
            >
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: item.color }}>{item.label}</div>
                <div
                  className="font-mono payment-tile-amount"
                  style={{ color: item.color }}
                >
                  {formatCurrency(amount)}
                </div>
              </div>

              {onSelectMethod && (
                <button
                  type="button"
                  className="btn btn-sm payment-tile-btn"
                  style={{
                    background: isSelected ? item.color : '#ffffff',
                    color: isSelected ? '#ffffff' : item.color,
                    border: `1px solid ${item.border}`,
                  }}
                  onClick={() => onSelectMethod(item.key)}
                >
                  {isSelected ? 'Showing Customers' : 'Customers (ग्राहक)'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
