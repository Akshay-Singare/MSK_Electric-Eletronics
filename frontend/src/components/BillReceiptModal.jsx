import shopLogo from '../assets/msk-logo.jpg';
import { usePdfWhatsAppShare } from '../hooks/usePdfWhatsAppShare';
import { formatCurrency, formatDateTime, formatQty, getPaymentModeLabel } from '../utils/formatters';
import { createBillPdfFile, downloadBillPdf } from '../utils/pdf/billPdfGenerator';
import { resolveShopInfo } from '../utils/shopUtils';
import { buildMarathiBillMessage, buildWhatsAppBillUrl } from '../utils/whatsapp';
import WhatsAppReadyBanner from './common/WhatsAppReadyBanner';
import { DownloadIcon, PrintIcon, WhatsAppIcon } from './Icons';
import Modal from './Modal';
import { PaymentStatusBadge } from './StatusBadge';

export default function BillReceiptModal({ open, sale, shopSettings, onClose, notify }) {
  const safeSale = sale || { billNumber: '', customerName: '', customerMobile: '', items: [] };
  const messageWithPdf = sale
    ? buildMarathiBillMessage(sale, shopSettings, { pdfIncluded: true })
    : '';
  const whatsappUrlWithPdf = sale
    ? buildWhatsAppBillUrl(sale, shopSettings, { pdfIncluded: true })
    : '';
  const directWhatsappUrl = sale
    ? buildWhatsAppBillUrl(sale, shopSettings, { pdfIncluded: false })
    : '';

  const {
    busy,
    shareState,
    resetShareState,
    handleDownloadPdf,
    handleSendWhatsAppWithPdf,
  } = usePdfWhatsAppShare({
    title: `Bill ${safeSale.billNumber}`,
    messageWithPdf,
    customerMobile: safeSale.customerMobile,
    whatsappUrlWithPdf,
    downloadPdf: () => downloadBillPdf(sale, shopSettings),
    createPdfFile: () => createBillPdfFile(sale, shopSettings),
    pdfSuccessPrefix: 'PDF बिल पावती डाउनलोड झाली',
    notify,
  });

  if (!open || !sale) return null;

  const shop = resolveShopInfo(shopSettings);
  const handleClose = () => {
    resetShareState();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      wide
      title={`बिल पावती — ${sale.billNumber}`}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={handleClose}>
            Close
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
            <PrintIcon size={16} />
            Print
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={Boolean(busy)}
            onClick={handleDownloadPdf}
          >
            <DownloadIcon size={16} />
            {busy === 'pdf' ? 'PDF तयार होत आहे...' : 'Download PDF'}
          </button>
          <button
            type="button"
            className="btn btn-whatsapp"
            disabled={Boolean(busy)}
            onClick={handleSendWhatsAppWithPdf}
          >
            <WhatsAppIcon size={16} />
            {busy === 'whatsapp' ? 'PDF तयार होत आहे...' : 'Send PDF + Message (WhatsApp)'}
          </button>
          <a
            href={directWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
            title={`Open WhatsApp chat with ${sale.customerMobile}`}
          >
            <WhatsAppIcon size={15} />
            Message Only
          </a>
        </>
      }
    >
      <WhatsAppReadyBanner
        shareState={shareState}
        title={`Bill ${sale.billNumber}`}
        text={messageWithPdf}
        onDismiss={resetShareState}
        notify={notify}
      />

      <div className="receipt-paper">
        <div className="receipt-header">
          <img src={shopLogo} alt="MSK Electric & Electronics" className="receipt-logo" />
          <div className="receipt-shop-mr">{shop.shopNameMr}</div>
          <div className="receipt-shop-en">{shop.shopNameEn}</div>
          {shop.address && (
            <div style={{ fontSize: 12, color: '#475569', marginTop: 3 }}>{shop.address}</div>
          )}
          <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>
            {shopSettings?.ownerName ? `प्रो.: ${shopSettings.ownerName}` : ''}
            {shopSettings?.ownerName && shop.phoneText ? ' | ' : ''}
            {shop.phoneText ? `मो.: ${shop.phoneText}` : ''}
          </div>
          <div style={{ marginTop: 8, fontWeight: 700, fontSize: 12, letterSpacing: '0.04em' }}>
            खरेदी बिल पावती / BILL RECEIPT
          </div>
        </div>

        <div className="receipt-meta">
          <div>
            <div>
              <strong>ग्राहक (Customer):</strong> {sale.customerName}
            </div>
            <div>
              <strong>मोबाईल (Mobile):</strong> {sale.customerMobile}
            </div>
            {sale.customerAddress && (
              <div>
                <strong>पत्ता (Address):</strong> {sale.customerAddress}
              </div>
            )}
          </div>
          <div style={{ textAlign: 'right' }}>
            <div>
              <strong>बिल क्र.:</strong> {sale.billNumber}
            </div>
            <div>
              <strong>दिनांक:</strong> {formatDateTime(sale.saleDate)}
            </div>
            <div style={{ marginTop: 4 }} className="no-print">
              <PaymentStatusBadge status={sale.paymentStatus} />
            </div>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>वस्तू (Item)</th>
                <th className="text-right">प्रमाण (Qty)</th>
                <th className="text-right">दर (Rate)</th>
                <th className="text-right">रक्कम (Total)</th>
              </tr>
            </thead>
            <tbody>
              {(sale.items || []).map((item, idx) => (
                <tr key={item.id || idx}>
                  <td>{idx + 1}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{item.productName}</div>
                    {item.shortageAction === 'ALLOW_NEGATIVE' && (
                      <div className="muted-sub no-print">
                        Stock saved negative ({formatQty(item.stockAfter)})
                      </div>
                    )}
                    {item.shortageAction === 'CLAMP_ZERO' && (
                      <div className="muted-sub no-print">Stock clamped to 0</div>
                    )}
                  </td>
                  <td className="text-right font-mono">
                    {formatQty(item.quantity)} {item.unit}
                  </td>
                  <td className="text-right font-mono">{formatCurrency(item.unitPrice)}</td>
                  <td className="text-right font-mono" style={{ fontWeight: 600 }}>
                    {formatCurrency(item.lineTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="receipt-totals">
          <div className="receipt-total-row grand">
            <span>एकूण रक्कम:</span>
            <span className="font-mono">{formatCurrency(sale.totalAmount)}</span>
          </div>
          <div className="receipt-total-row">
            <span>जमा ({getPaymentModeLabel(sale.paymentMode)}):</span>
            <span className="font-mono" style={{ color: '#047857', fontWeight: 600 }}>
              {formatCurrency(sale.paidAmount)}
            </span>
          </div>
          <div className="receipt-total-row">
            <span>बाकी (उधार) रक्कम:</span>
            <span
              className="font-mono"
              style={{
                color: Number(sale.pendingAmount) > 0 ? '#b91c1c' : '#047857',
                fontWeight: 700,
              }}
            >
              {formatCurrency(sale.pendingAmount)}
            </span>
          </div>
        </div>

        {sale.notes && (
          <div style={{ marginTop: 12, fontSize: 12, color: '#475569' }}>
            <strong>टीप (Note):</strong> {sale.notes}
          </div>
        )}

        <div className="receipt-footer">
          <div style={{ fontWeight: 600, color: '#0f172a' }}>{shop.footerMr}</div>
          <div style={{ marginTop: 4, fontSize: 11 }}>
            Digital Bill • {shop.shopNameEn}
          </div>
        </div>
      </div>
    </Modal>
  );
}
