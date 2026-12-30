import { formatCurrency, formatDateTime, formatQty } from '../../utils/formatters';
import { EmptyState } from '../Feedback';

export default function DistributorStockEntriesTable({ stockEntries = [], totalPurchased }) {
  if (stockEntries.length === 0) {
    return (
      <EmptyState
        title="No stock entries yet"
        description="Select this distributor when adding new items or restocking inventory."
      />
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Item Details (वस्तू)</th>
            <th className="text-right">Qty</th>
            <th className="text-right">Stock Change</th>
            <th className="text-right">Rate</th>
            <th className="text-right">Total</th>
            <th>Bill Ref / Note</th>
          </tr>
        </thead>
        <tbody>
          {stockEntries.map((tx) => {
            const meta = [tx.categoryName, tx.productBrand].filter(Boolean).join(' • ');
            const isOpening = tx.referenceNo === 'OPENING';
            return (
              <tr key={tx.id}>
                <td className="muted-sub" style={{ whiteSpace: 'nowrap' }}>
                  {formatDateTime(tx.transactionDate)}
                </td>
                <td>
                  <div style={{ fontWeight: 600 }}>{tx.productName}</div>
                  {meta && <div className="muted-sub">{meta}</div>}
                  {isOpening && (
                    <span className="badge badge-info" style={{ marginTop: 2 }}>
                      Opening Stock
                    </span>
                  )}
                </td>
                <td className="text-right font-mono" style={{ whiteSpace: 'nowrap' }}>
                  {formatQty(tx.quantity)} {tx.unit}
                </td>
                <td className="text-right font-mono muted-sub" style={{ whiteSpace: 'nowrap' }}>
                  {formatQty(tx.stockBefore)} → <strong>{formatQty(tx.stockAfter)}</strong>
                </td>
                <td className="text-right font-mono">{formatCurrency(tx.unitPrice)}</td>
                <td className="text-right font-mono" style={{ fontWeight: 700 }}>
                  {formatCurrency(tx.totalAmount)}
                </td>
                <td>
                  <div>{tx.note || '—'}</div>
                  {tx.referenceNo && tx.referenceNo !== 'OPENING' && (
                    <div className="muted-sub">Bill Ref: {tx.referenceNo}</div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr style={{ background: '#f1f5f9', fontWeight: 800 }}>
            <td colSpan={5} style={{ padding: '10px 14px' }}>
              Total Stock Purchased ({stockEntries.length} entries)
            </td>
            <td className="text-right font-mono" style={{ padding: '10px 14px' }}>
              {formatCurrency(totalPurchased)}
            </td>
            <td />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
