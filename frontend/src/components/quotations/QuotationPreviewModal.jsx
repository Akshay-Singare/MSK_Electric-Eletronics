import { useState } from 'react';
import shopLogo from '../../assets/msk-logo.jpg';
import { formatCurrency, formatDateTime, formatQty } from '../../utils/formatters';
import { createQuotationPdfFile, downloadQuotationPdf } from '../../utils/pdf/quotationPdfGenerator';
import { resolveShopInfo } from '../../utils/shopUtils';
import { buildMarathiQuotationMessage, buildWhatsAppQuotationUrl } from '../../utils/whatsapp';
import { DownloadIcon, PrintIcon, WhatsAppIcon } from '../Icons';
import Modal from '../Modal';

export default function QuotationPreviewModal({
  open,
  quotation,
  shopSettings,
  onClose,
  onConvertToBill,
  notify,
}) {
  const [busy, setBusy] = useState(null);

  if (!open || !quotation) return null;

  const shop = resolveShopInfo(shopSettings);
  const customCount = (quotation.items || []).filter((i) => i.customItem).length;

  const handleDownloadPdf = async () => {
    setBusy('pdf');
    try {
      const { fileName } = await downloadQuotationPdf(quotation, shopSettings);
      notify?.(`Quotation PDF डाउनलोड झाली: ${fileName}`, 'success');
    } catch (err) {
      notify?.(`PDF तयार करताना त्रुटी: ${err.message}`, 'error');
    } finally {
      setBusy(null);
    }
  };

  const handleSendWhatsAppWithPdf = async () => {
    setBusy('whatsapp');
    try {
      const message = buildMarathiQuotationMessage(quotation, shopSettings, { pdfIncluded: true });

      if (navigator.share && navigator.canShare) {
        const pdfFile = await createQuotationPdfFile(quotation, shopSettings);
        if (navigator.canShare({ files: [pdfFile] })) {
          await navigator.share({
            files: [pdfFile],
            title: `Quotation ${quotation.quotationNumber}`,
            text: message,
          });
          return;
        }
      }

      const { fileName } = await downloadQuotationPdf(quotation, shopSettings);
      const url = buildWhatsAppQuotationUrl(quotation, shopSettings, { pdfIncluded: true });
      window.open(url, '_blank', 'noopener,noreferrer');
      notify?.(`PDF डाउनलोड झाली (${fileName}). WhatsApp मध्ये फक्त ही PDF अटॅच करून पाठवा.`, 'info');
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
      title={`कोटेशन / अंदाजपत्रक — ${quotation.quotationNumber}`}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          {quotation.status !== 'CONVERTED' && (
            <button
              type="button"
              className="btn btn-warning"
              onClick={() => onConvertToBill(quotation)}
            >
              Convert to Bill (बिलात रूपांतरित)
            </button>
          )}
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
            {busy === 'whatsapp' ? 'तयार होत आहे...' : 'WhatsApp + PDF कोटेशन'}
          </button>
        </>
      }
    >
      <div className="receipt-paper">
        <div className="receipt-header" style={{ borderBottomColor: '#d97706' }}>
          <img src={shopLogo} alt="MSK Electric & Electronics" className="receipt-logo" />
          <div className="receipt-shop-mr">{shop.shopNameMr}</div>
          <div className="receipt-shop-en">{shop.shopNameEn}</div>
          {shop.address && (
            <div style={{ fontSize: 12, color: '#475569', marginTop: 3 }}>{shop.address}</div>
          )}
          {shop.phoneText && (
            <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>मो.: {shop.phoneText}</div>
          )}
          <div style={{ marginTop: 8 }}>
            <span className="badge badge-warning">
              कोटेशन / अंदाजपत्रक (QUOTATION — हे अंतिम बिल नाही)
            </span>
          </div>
        </div>

        <div className="receipt-meta">
          <div>
            <div>
              <strong>ग्राहक:</strong> {quotation.customerName}
            </div>
            <div>
              <strong>मोबाईल:</strong> {quotation.customerMobile}
            </div>
            {quotation.customerAddress && (
              <div>
                <strong>पत्ता:</strong> {quotation.customerAddress}
              </div>
            )}
          </div>
          <div style={{ textAlign: 'right' }}>
            <div>
              <strong>कोटेशन क्र.:</strong> {quotation.quotationNumber}
            </div>
            <div>
              <strong>दिनांक:</strong> {formatDateTime(quotation.quotationDate)}
            </div>
          </div>
        </div>

        {customCount > 0 && quotation.status !== 'CONVERTED' && (
          <div className="alert alert-warning no-print" style={{ marginBottom: 12 }}>
            या कोटेशनमध्ये {customCount} कस्टम वस्तू आहेत ज्या Inventory मध्ये नाहीत. बिलात रूपांतरित करताना फक्त Inventory वस्तू जोडल्या जातील.
          </div>
        )}

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>वस्तू (Item)</th>
                <th className="text-right">प्रमाण</th>
                <th className="text-right">अंदाजे दर</th>
                <th className="text-right">रक्कम</th>
              </tr>
            </thead>
            <tbody>
              {(quotation.items || []).map((item, idx) => (
                <tr key={item.id || idx}>
                  <td>{idx + 1}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{item.itemName}</div>
                    {item.customItem && (
                      <div className="muted-sub no-print">Custom item (not in inventory)</div>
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
            <span>एकूण अंदाजे रक्कम:</span>
            <span className="font-mono">{formatCurrency(quotation.totalAmount)}</span>
          </div>
        </div>

        {quotation.notes && (
          <div style={{ marginTop: 12, fontSize: 12, color: '#475569' }}>
            <strong>टीप:</strong> {quotation.notes}
          </div>
        )}

        <div className="receipt-footer">
          <div style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>
            {shop.shopNameMr} ला भेट दिल्याबद्दल धन्यवाद!
          </div>
          <div style={{ fontWeight: 600, fontSize: 12, color: '#b45309', marginTop: 2 }}>
            अतूट नातं एक विश्वासाचं...
          </div>
          <div style={{ marginTop: 5, fontSize: 11 }}>
            Digital Quotation • {shop.shopNameEn}
          </div>
        </div>
      </div>
    </Modal>
  );
}
