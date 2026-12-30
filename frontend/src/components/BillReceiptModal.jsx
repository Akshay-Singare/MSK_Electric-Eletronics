import { useState } from 'react';
import shopLogo from '../assets/msk-logo.jpg';
import { formatCurrency, formatDateTime, formatQty, getPaymentModeLabel } from '../utils/formatters';
import { createBillPdfFile, downloadBillPdf } from '../utils/pdf/billPdfGenerator';
import { buildMarathiBillMessage, buildWhatsAppBillUrl } from '../utils/whatsapp';
import { resolveShopInfo } from '../utils/shopUtils';
import { DownloadIcon, PrintIcon, WhatsAppIcon } from './Icons';
import Modal from './Modal';
import { PaymentStatusBadge } from './StatusBadge';

export default function BillReceiptModal({ open, sale, shopSettings, onClose, notify }) {
  const [busy, setBusy] = useState(null);

  if (!open || !sale) return null;

  const shop = resolveShopInfo(shopSettings);

  const handleDownloadPdf = async () => {
    setBusy('pdf');
    try {
      const { fileName } = await downloadBillPdf(sale, shopSettings);
      notify?.(`PDF बिल पावती डाउनलोड झाली: ${fileName}`, 'success');
    } catch (err) {
      notify?.(`PDF तयार करताना त्रुटी: ${err.message}`, 'error');
    } finally {
      setBusy(null);
    }
  };

  const handleSendWhatsAppWithPdf = async () => {
    setBusy('whatsapp');
    try {
      const message = buildMarathiBillMessage(sale, shopSettings, { pdfIncluded: true });

      // On mobile browsers that support file sharing, share the PDF directly into WhatsApp.
      if (navigator.share && navigator.canShare) {
        const pdfFile = await createBillPdfFile(sale, shopSettings);
        if (navigator.canShare({ files: [pdfFile] })) {
          await navigator.share({
            files: [pdfFile],
            title: `Bill ${sale.billNumber}`,
            text: message,
          });
          return;
        }
      }

      // On desktop browsers, WhatsApp Web cannot auto-attach local files:
      // 1) Download the PDF pavti cleanly, 2) Open WhatsApp with the polite Marathi greeting.
      const { fileName } = await downloadBillPdf(sale, shopSettings);
      const whatsappUrl = buildWhatsAppBillUrl(sale, shopSettings, { pdfIncluded: true });
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      notify?.(
        `PDF डाउनलोड झाली (${fileName}). WhatsApp मध्ये फक्त ही PDF फाईल अटॅच करून पाठवा.`,
        'info'
      );
    } catch (err) {
      if (err?.name !== 'AbortError') {
        notify?.(`WhatsApp / PDF उघडताना त्रुटी: ${err.message}`, 'error');
      }
    } finally {
      setBusy(null);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title={`बिल पावती — ${sale.billNumber}`}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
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
            {busy === 'pdf' ? 'PDF तयार होत आहे...' : 'Download PDF Pavti'}
          </button>
          <button
            type="button"
            className="btn btn-whatsapp"
            disabled={Boolean(busy)}
            onClick={handleSendWhatsAppWithPdf}
          >
            <WhatsAppIcon size={16} />
            {busy === 'whatsapp' ? 'तयार होत आहे...' : 'WhatsApp + PDF पावती पाठवा'}
          </button>
        </>
      }
    >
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
