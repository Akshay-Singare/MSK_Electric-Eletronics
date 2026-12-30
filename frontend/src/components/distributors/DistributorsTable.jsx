import { formatCurrency } from '../../utils/formatters';
import { EditIcon, TrashIcon } from '../Icons';

export default function DistributorsTable({
  distributors,
  onOpenLedger,
  onPay,
  onEdit,
  onDelete,
}) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Distributor (वितरक)</th>
            <th>Phone</th>
            <th className="text-right">Stock Entries</th>
            <th className="text-right">Total Stock Got</th>
            <th className="text-right">Paid (दिलेले)</th>
            <th className="text-right">Remaining (बाकी)</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {distributors.map((d) => (
            <tr
              key={d.id}
              onClick={() => onOpenLedger(d)}
              style={{ cursor: 'pointer' }}
              title={`Click to view stock & payment history for ${d.name}`}
            >
              <td>
                <div style={{ fontWeight: 600, color: '#1d4ed8' }}>{d.name}</div>
                {(d.address || d.gstNumber) && (
                  <div className="muted-sub">
                    {[d.address, d.gstNumber ? `GST: ${d.gstNumber}` : ''].filter(Boolean).join(' • ')}
                  </div>
                )}
              </td>
              <td className="font-mono">{d.phone || '—'}</td>
              <td className="text-right font-mono">{d.stockEntriesCount}</td>
              <td className="text-right font-mono" style={{ fontWeight: 600 }}>
                {formatCurrency(d.totalPurchased)}
              </td>
              <td className="text-right font-mono" style={{ color: '#047857' }}>
                {formatCurrency(d.totalPaid)}
              </td>
              <td
                className="text-right font-mono"
                style={{
                  fontWeight: 700,
                  color: Number(d.remainingBalance) > 0 ? '#b91c1c' : '#047857',
                }}
              >
                {formatCurrency(d.remainingBalance)}
              </td>
              <td className="text-right" onClick={(e) => e.stopPropagation()}>
                <div className="row-actions">
                  <button
                    type="button"
                    className="btn btn-sm btn-warning"
                    onClick={() => onPay(d)}
                  >
                    + Pay
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-secondary"
                    onClick={() => onOpenLedger(d)}
                  >
                    History
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost btn-icon"
                    onClick={() => onEdit(d)}
                    title="Edit distributor"
                  >
                    <EditIcon />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost btn-icon"
                    onClick={() => onDelete(d)}
                    title="Delete distributor"
                  >
                    <TrashIcon />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
