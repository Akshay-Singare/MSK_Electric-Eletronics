import { formatCurrency } from '../../utils/formatters';
import { buildCustomerReminderUrl } from '../../utils/whatsapp';
import { EditIcon, WhatsAppIcon } from '../Icons';

export default function CustomersTable({ customers, shopSettings, onOpenHistory, onEdit }) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Customer</th>
            <th>Mobile</th>
            <th>Address</th>
            <th className="text-right">Bills</th>
            <th className="text-right">Total Purchased</th>
            <th className="text-right">Pending (बाकी)</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((c) => (
            <tr
              key={c.id}
              onClick={() => onOpenHistory(c)}
              style={{ cursor: 'pointer' }}
              title={`Click to view purchase history for ${c.name}`}
            >
              <td style={{ fontWeight: 600, color: '#1d4ed8' }}>{c.name}</td>
              <td className="font-mono">{c.mobile}</td>
              <td className="muted-sub">{c.address || '—'}</td>
              <td className="text-right font-mono">{c.totalBills}</td>
              <td className="text-right font-mono">{formatCurrency(c.totalPurchased)}</td>
              <td
                className="text-right font-mono"
                style={{
                  fontWeight: 700,
                  color: Number(c.pendingBalance) > 0 ? '#b91c1c' : '#047857',
                }}
              >
                {formatCurrency(c.pendingBalance)}
              </td>
              <td className="text-right" onClick={(e) => e.stopPropagation()}>
                <div className="row-actions">
                  {Number(c.pendingBalance) > 0 && (
                    <a
                      href={buildCustomerReminderUrl(c, shopSettings)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-whatsapp"
                      title="Send Marathi Udhar reminder on WhatsApp"
                    >
                      <WhatsAppIcon size={13} />
                      बाकी स्मरणपत्र
                    </a>
                  )}
                  <button
                    type="button"
                    className="btn btn-sm btn-secondary"
                    onClick={() => onOpenHistory(c)}
                  >
                    History
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost btn-icon"
                    onClick={() => onEdit(c)}
                    title="Edit customer"
                  >
                    <EditIcon />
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
