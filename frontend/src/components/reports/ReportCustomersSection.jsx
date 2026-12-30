import { PAYMENT_CUSTOMER_FILTERS } from '../../constants/paymentConstants';
import { formatCurrency } from '../../utils/formatters';
import { EmptyState } from '../Feedback';

function matchesMethod(customer, method) {
  switch (method) {
    case 'CASH':
      return Number(customer.cashPaid) > 0;
    case 'UPI':
      return Number(customer.upiPaid) > 0;
    case 'CARD':
      return Number(customer.cardPaid) > 0;
    case 'OTHER':
      return Number(customer.otherPaid) > 0;
    case 'CREDIT':
      return Number(customer.pendingAmount) > 0;
    default:
      return true;
  }
}

export default function ReportCustomersSection({
  customerRows = [],
  expanded,
  selectedMethod = 'ALL',
  onToggleExpand,
  onMethodChange,
  onOpenBills,
}) {
  const filteredRows = customerRows.filter((c) => matchesMethod(c, selectedMethod));
  const activeFilterLabel =
    PAYMENT_CUSTOMER_FILTERS.find((m) => m.key === selectedMethod)?.label || 'All';

  return (
    <div className="card" style={{ marginTop: 18 }}>
      <div className="card-header" style={{ flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 className="card-title">Customers in Selected Range (ग्राहक तपशील)</h2>
          <div className="muted-sub">
            {filteredRows.length} customer(s)
            {selectedMethod !== 'ALL' ? ` filtered by ${activeFilterLabel}` : ' purchased'}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {onOpenBills && (
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => onOpenBills('')}
            >
              Open Bills / Pavti
            </button>
          )}
          <button
            type="button"
            className={`btn btn-sm ${expanded ? 'btn-secondary' : 'btn-primary'}`}
            onClick={onToggleExpand}
          >
            {expanded ? 'Hide Customers (लपवा)' : 'Show Customers (ग्राहक दाखवा)'}
          </button>
        </div>
      </div>

      {expanded && (
        <>
          <div
            style={{
              padding: '10px 18px',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              gap: 6,
              flexWrap: 'wrap',
              background: '#f8fafc',
            }}
          >
            {PAYMENT_CUSTOMER_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                className={`btn btn-sm ${selectedMethod === f.key ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: 12, padding: '4px 10px' }}
                onClick={() => onMethodChange(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredRows.length === 0 ? (
            <EmptyState
              title="No matching customers"
              description={
                selectedMethod !== 'ALL'
                  ? `No customers paid using ${activeFilterLabel} in the selected date range.`
                  : 'No customer bills were recorded between the selected dates.'
              }
            />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Customer Details (ग्राहक माहिती)</th>
                    <th className="text-right">Bills</th>
                    <th className="text-right">Total Sales</th>
                    <th className="text-right">Cash</th>
                    <th className="text-right">UPI</th>
                    <th className="text-right">Card</th>
                    <th className="text-right">Other</th>
                    <th className="text-right">Pending</th>
                    <th className="text-right">Profit (नफा)</th>
                    {onOpenBills && <th className="text-right">Bills / Pavti</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((c) => (
                    <tr key={c.customerId}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{c.customerName}</div>
                        <div className="muted-sub">
                          मो.: {c.customerMobile}
                          {c.customerAddress ? ` • ${c.customerAddress}` : ''}
                        </div>
                        {c.billNumbers?.length > 0 && (
                          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 4 }}>
                            {c.billNumbers.map((billNo) =>
                              onOpenBills ? (
                                <button
                                  key={billNo}
                                  type="button"
                                  className="badge badge-neutral chip-btn"
                                  title={`Open ${billNo} in Bills / Pavti`}
                                  onClick={() => onOpenBills(billNo)}
                                >
                                  {billNo}
                                </button>
                              ) : (
                                <span key={billNo} className="muted-sub">
                                  {billNo}
                                </span>
                              )
                            )}
                          </div>
                        )}
                      </td>
                      <td className="text-right font-mono">{c.billCount}</td>
                      <td className="text-right font-mono" style={{ fontWeight: 600 }}>
                        {formatCurrency(c.totalSales)}
                      </td>
                      <td className="text-right font-mono" style={{ color: '#047857' }}>
                        {formatCurrency(c.cashPaid)}
                      </td>
                      <td className="text-right font-mono" style={{ color: '#1d4ed8' }}>
                        {formatCurrency(c.upiPaid)}
                      </td>
                      <td className="text-right font-mono" style={{ color: '#7c3aed' }}>
                        {formatCurrency(c.cardPaid)}
                      </td>
                      <td className="text-right font-mono" style={{ color: '#0f766e' }}>
                        {formatCurrency(c.otherPaid)}
                      </td>
                      <td
                        className="text-right font-mono"
                        style={{
                          fontWeight: 700,
                          color: Number(c.pendingAmount) > 0 ? '#b91c1c' : '#64748b',
                        }}
                      >
                        {formatCurrency(c.pendingAmount)}
                      </td>
                      <td
                        className="text-right font-mono"
                        style={{
                          fontWeight: 700,
                          color: Number(c.profit) >= 0 ? '#047857' : '#b91c1c',
                        }}
                      >
                        {formatCurrency(c.profit)}
                      </td>
                      {onOpenBills && (
                        <td className="text-right">
                          <button
                            type="button"
                            className="btn btn-sm btn-secondary"
                            onClick={() => onOpenBills(c.customerMobile || c.customerName)}
                          >
                            View Bills
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
