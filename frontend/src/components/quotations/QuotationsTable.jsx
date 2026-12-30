import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { buildWhatsAppQuotationUrl } from '../../utils/whatsapp';
import { EditIcon, TrashIcon, WhatsAppIcon } from '../Icons';

export default function QuotationsTable({
  quotations,
  shopSettings,
  onConvertToBill,
  onPreview,
  onEdit,
  onDelete,
}) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Quotation No / Date</th>
            <th>Customer</th>
            <th className="text-right">Items</th>
            <th className="text-right">Estimated Total</th>
            <th>Status</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {quotations.map((q) => (
            <tr key={q.id}>
              <td>
                <div style={{ fontWeight: 600 }}>{q.quotationNumber}</div>
                <div className="muted-sub">{formatDateTime(q.quotationDate)}</div>
              </td>
              <td>
                <div style={{ fontWeight: 600 }}>{q.customerName}</div>
                <div className="muted-sub">{q.customerMobile}</div>
              </td>
              <td className="text-right font-mono">{(q.items || []).length}</td>
              <td className="text-right font-mono" style={{ fontWeight: 700 }}>
                {formatCurrency(q.totalAmount)}
              </td>
              <td>
                {q.status === 'CONVERTED' ? (
                  <div>
                    <span className="badge badge-success">Converted</span>
                    {q.convertedBillNumber && (
                      <div className="muted-sub">{q.convertedBillNumber}</div>
                    )}
                  </div>
                ) : (
                  <span className="badge badge-warning">Open (अंदाजपत्रक)</span>
                )}
              </td>
              <td className="text-right">
                <div className="row-actions">
                  {q.status !== 'CONVERTED' && (
                    <button
                      type="button"
                      className="btn btn-sm btn-warning"
                      onClick={() => onConvertToBill(q)}
                    >
                      Convert to Bill
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-sm btn-secondary"
                    onClick={() => onPreview(q)}
                  >
                    View / PDF
                  </button>
                  <a
                    href={buildWhatsAppQuotationUrl(q, shopSettings)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-sm btn-whatsapp btn-icon"
                    title="Send Marathi quotation on WhatsApp"
                  >
                    <WhatsAppIcon size={14} />
                  </a>
                  {q.status !== 'CONVERTED' && (
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost btn-icon"
                      title="Edit quotation"
                      onClick={() => onEdit(q)}
                    >
                      <EditIcon />
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost btn-icon"
                    title="Delete quotation"
                    onClick={() => onDelete(q)}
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
