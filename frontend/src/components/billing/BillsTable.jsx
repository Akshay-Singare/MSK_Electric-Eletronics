import { formatCurrency, formatDateTime, getPaymentModeLabel } from '../../utils/formatters';
import { buildSaleReminderUrl } from '../../utils/whatsapp';
import { buildBillWhatsAppShare } from '../../utils/whatsappDocumentShare';
import WhatsAppPdfButton from '../common/WhatsAppPdfButton';
import { WhatsAppIcon } from '../Icons';
import { PaymentStatusBadge } from '../StatusBadge';

export default function BillsTable({ sales, shopSettings, onCollectDue, onViewBill, notify, onNeedsTap }) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Bill No / Date</th>
            <th>Customer</th>
            <th>Payment</th>
            <th className="text-right">Total</th>
            <th className="text-right">Paid</th>
            <th className="text-right">Pending (बाकी)</th>
            <th>Status</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {sales.map((sale) => (
            <tr key={sale.id}>
              <td>
                <div style={{ fontWeight: 600 }}>{sale.billNumber}</div>
                <div className="muted-sub">{formatDateTime(sale.saleDate)}</div>
              </td>
              <td>
                <div style={{ fontWeight: 600 }}>{sale.customerName}</div>
                <div className="muted-sub">{sale.customerMobile}</div>
              </td>
              <td>
                <span className="badge badge-neutral">
                  {getPaymentModeLabel(sale.paymentMode)}
                </span>
              </td>
              <td className="text-right font-mono" style={{ fontWeight: 600 }}>
                {formatCurrency(sale.totalAmount)}
              </td>
              <td className="text-right font-mono" style={{ color: '#047857' }}>
                {formatCurrency(sale.paidAmount)}
              </td>
              <td
                className="text-right font-mono"
                style={{
                  fontWeight: 700,
                  color: Number(sale.pendingAmount) > 0 ? '#b91c1c' : '#047857',
                }}
              >
                {formatCurrency(sale.pendingAmount)}
              </td>
              <td>
                <PaymentStatusBadge status={sale.paymentStatus} />
              </td>
              <td className="text-right">
                <div className="row-actions">
                  {Number(sale.pendingAmount) > 0 && (
                    <>
                      <button
                        type="button"
                        className="btn btn-sm btn-warning"
                        onClick={() => onCollectDue(sale)}
                      >
                        + Collect Due
                      </button>
                      <a
                        href={buildSaleReminderUrl(sale, shopSettings)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm btn-whatsapp"
                        title="Send Marathi pending payment reminder on WhatsApp"
                      >
                        <WhatsAppIcon size={13} />
                        बाकी स्मरणपत्र
                      </a>
                    </>
                  )}
                  <button
                    type="button"
                    className="btn btn-sm btn-secondary"
                    onClick={() => onViewBill(sale)}
                  >
                    View / PDF
                  </button>
                  <WhatsAppPdfButton
                    share={buildBillWhatsAppShare(sale, shopSettings)}
                    notify={notify}
                    onNeedsTap={onNeedsTap}
                    buttonTitle="Send PDF + Marathi bill on WhatsApp"
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
