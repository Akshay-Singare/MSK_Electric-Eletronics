import { useState } from 'react';
import { formatCurrency, formatDateTime, getPaymentModeLabel } from '../../utils/formatters';
import { buildBillWhatsAppShare } from '../../utils/whatsappDocumentShare';
import WhatsAppPdfButton from '../common/WhatsAppPdfButton';
import WhatsAppReadyBanner from '../common/WhatsAppReadyBanner';
import { EmptyState, LoadingSpinner } from '../Feedback';
import Modal from '../Modal';
import { PaymentStatusBadge } from '../StatusBadge';

export default function CustomerLedgerModal({
  customer,
  sales,
  loading,
  shopSettings,
  onClose,
  onViewBill,
  notify,
}) {
  const [pendingShare, setPendingShare] = useState(null);

  if (!customer) return null;

  return (
    <Modal
      open
      onClose={onClose}
      wide
      title={`Purchase History — ${customer.name}`}
      footer={
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Close
        </button>
      }
    >
      <div className="ledger-summary-grid">
        <div>
          <div className="muted-sub">Mobile</div>
          <div className="font-mono" style={{ fontWeight: 700 }}>{customer.mobile}</div>
        </div>
        <div>
          <div className="muted-sub">Total Bills</div>
          <div className="font-mono" style={{ fontWeight: 700 }}>{customer.totalBills}</div>
        </div>
        <div>
          <div className="muted-sub">Total Purchased</div>
          <div className="font-mono" style={{ fontWeight: 700 }}>
            {formatCurrency(customer.totalPurchased)}
          </div>
        </div>
        <div>
          <div className="muted-sub">Pending (बाकी)</div>
          <div
            className="font-mono"
            style={{
              fontWeight: 700,
              color: Number(customer.pendingBalance) > 0 ? '#b91c1c' : '#047857',
            }}
          >
            {formatCurrency(customer.pendingBalance)}
          </div>
        </div>
      </div>

      {pendingShare && (
        <WhatsAppReadyBanner
          shareState={pendingShare.shareState}
          title={pendingShare.title}
          text={pendingShare.text}
          onDismiss={() => setPendingShare(null)}
          notify={notify}
        />
      )}

      {loading ? (
        <LoadingSpinner label="Loading purchase history..." />
      ) : sales.length === 0 ? (
        <EmptyState title="No bills yet for this customer" />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Bill</th>
                <th>Payment</th>
                <th className="text-right">Total</th>
                <th className="text-right">Pending</th>
                <th>Status</th>
                <th className="text-right">Action</th>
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
                    <span className="badge badge-neutral">
                      {getPaymentModeLabel(sale.paymentMode)}
                    </span>
                  </td>
                  <td className="text-right font-mono">{formatCurrency(sale.totalAmount)}</td>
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
                      <button
                        type="button"
                        className="btn btn-sm btn-secondary"
                        onClick={() => onViewBill(sale)}
                      >
                        Pavti
                      </button>
                      <WhatsAppPdfButton
                        share={buildBillWhatsAppShare(sale, shopSettings)}
                        notify={notify}
                        onNeedsTap={setPendingShare}
                        buttonTitle="Send PDF + Marathi bill on WhatsApp"
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  );
}
