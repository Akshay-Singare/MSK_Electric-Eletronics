import { formatCurrency, formatDateTime, getPaymentModeLabel } from '../../utils/formatters';
import { EmptyState } from '../Feedback';

export default function DistributorPaymentsTable({ payments = [], totalPaid }) {
  if (payments.length === 0) {
    return (
      <EmptyState
        title="No payments recorded yet"
        description="Click '+ Pay Distributor' to record a payment."
      />
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Mode</th>
            <th className="text-right">Amount Paid</th>
            <th>Ref / Note</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((p) => (
            <tr key={p.id}>
              <td className="muted-sub" style={{ whiteSpace: 'nowrap' }}>
                {formatDateTime(p.paidAt)}
              </td>
              <td>
                <span className="badge badge-neutral">
                  {getPaymentModeLabel(p.paymentMode)}
                </span>
              </td>
              <td
                className="text-right font-mono"
                style={{ fontWeight: 700, color: '#047857' }}
              >
                {formatCurrency(p.amount)}
              </td>
              <td>
                <div>{p.note || '—'}</div>
                {p.referenceNo && <div className="muted-sub">Ref: {p.referenceNo}</div>}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr style={{ background: '#f1f5f9', fontWeight: 800 }}>
            <td colSpan={2} style={{ padding: '10px 14px' }}>
              Total Paid ({payments.length} payments)
            </td>
            <td
              className="text-right font-mono"
              style={{ padding: '10px 14px', color: '#047857' }}
            >
              {formatCurrency(totalPaid)}
            </td>
            <td />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
