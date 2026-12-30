import { formatCurrency, formatDateTime, formatQty } from '../../utils/formatters';
import { EmptyState, LoadingSpinner } from '../Feedback';
import { TransactionTypeBadge } from '../StatusBadge';

export default function StockHistoryTable({ transactions, loading, footer = null }) {
  const totalPurchaseExpense = transactions
    .filter((t) => t.type === 'PURCHASE_IN')
    .reduce((sum, t) => sum + Number(t.totalAmount || 0), 0);

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Recent Stock Movements &amp; Purchase Expenses</h2>
        <span className="badge badge-info font-mono">
          Total Stock Expense: {formatCurrency(totalPurchaseExpense)}
        </span>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading stock history..." />
      ) : transactions.length === 0 ? (
        <EmptyState
          title="No stock transactions yet"
          description="Stock additions (expenses) and sales deductions will appear here automatically."
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Item</th>
                <th>Type</th>
                <th className="text-right">Qty</th>
                <th className="text-right">Stock Change</th>
                <th className="text-right">Rate</th>
                <th className="text-right">Total Amount</th>
                <th>Note / Ref</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id}>
                  <td className="muted-sub">{formatDateTime(tx.transactionDate)}</td>
                  <td style={{ fontWeight: 600 }}>{tx.productName}</td>
                  <td>
                    <TransactionTypeBadge type={tx.type} />
                  </td>
                  <td className="text-right font-mono">
                    {formatQty(tx.quantity)} {tx.unit}
                  </td>
                  <td className="text-right font-mono muted-sub">
                    {formatQty(tx.stockBefore)} → <strong>{formatQty(tx.stockAfter)}</strong>
                  </td>
                  <td className="text-right font-mono">{formatCurrency(tx.unitPrice)}</td>
                  <td className="text-right font-mono" style={{ fontWeight: 600 }}>
                    {formatCurrency(tx.totalAmount)}
                  </td>
                  <td>
                    <div>{tx.note || '—'}</div>
                    {tx.distributorName && (
                      <div className="muted-sub" style={{ color: '#1d4ed8', fontWeight: 600 }}>
                        Distributor: {tx.distributorName}
                      </div>
                    )}
                    {tx.referenceNo && <div className="muted-sub">Ref: {tx.referenceNo}</div>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!loading && footer}
    </div>
  );
}
