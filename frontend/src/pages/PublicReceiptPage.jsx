import { useEffect, useState } from 'react';
import { publicApi } from '../api/publicApi';
import shopLogo from '../assets/msk-logo.jpg';
import { EmptyState, LoadingSpinner } from '../components/Feedback';
import { DownloadIcon, PrintIcon } from '../components/Icons';
import { PaymentStatusBadge } from '../components/StatusBadge';
import { DEVELOPER_NAME, DEVELOPER_URL } from '../constants/appConstants';
import {
  formatCurrency,
  formatDateTime,
  formatQty,
  getPaymentModeLabel,
} from '../utils/formatters';
import { downloadBillPdf } from '../utils/pdf/billPdfGenerator';
import { downloadQuotationPdf } from '../utils/pdf/quotationPdfGenerator';
import { resolveShopInfo } from '../utils/shopUtils';

export default function PublicReceiptPage({ type, token, shopSettings }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);

  const isQuotation = type === 'quotation';
  const shop = resolveShopInfo(shopSettings);

  useEffect(() => {
    let active = true;
    const req = isQuotation
      ? publicApi.getQuotationByToken(token)
      : publicApi.getBillByToken(token);

    req
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Document not found');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isQuotation, token]);

  const handleDownloadPdf = async () => {
    if (!data) return;
    setDownloading(true);
    try {
      if (isQuotation) {
        await downloadQuotationPdf(data, shopSettings);
      } else {
        await downloadBillPdf(data, shopSettings);
      }
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div style={{ minHeight: '100dvh', background: '#f1f5f9', padding: '18px 12px 40px' }}>
      <div style={{ maxWidth: 780, margin: '0 auto' }}>
        {loading ? (
          <div className="card">
            <LoadingSpinner label={isQuotation ? 'Loading quotation...' : 'Loading bill pavti...'} />
          </div>
        ) : error || !data ? (
          <div className="card">
            <EmptyState
              title="Link not found"
              description={error || 'This bill/quotation link may be invalid or removed.'}
              action={
                <a href="/" className="btn btn-primary btn-sm">
                  Go to Shop Home
                </a>
              }
            />
          </div>
        ) : (
          <>
            <div
              className="no-print"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 10,
                marginBottom: 14,
              }}
            >
              <a href="/" className="btn btn-secondary btn-sm">
                ← Shop Home
              </a>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => window.print()}
                >
                  <PrintIcon size={15} />
                  Print
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={downloading}
                  onClick={handleDownloadPdf}
                >
                  <DownloadIcon size={15} />
                  {downloading ? 'PDF तयार होत आहे...' : 'Download PDF'}
                </button>
              </div>
            </div>

            <div className="receipt-paper card">
              <div
                className="receipt-header"
                style={isQuotation ? { borderBottomColor: '#d97706' } : undefined}
              >
                <img src={shopLogo} alt={shop.shopNameEn} className="receipt-logo" />
                <div className="receipt-shop-mr">{shop.shopNameMr}</div>
                <div className="receipt-shop-en">{shop.shopNameEn}</div>
                {shop.address && (
                  <div style={{ fontSize: 12, color: '#475569', marginTop: 3 }}>{shop.address}</div>
                )}
                {shop.phoneText && (
                  <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>
                    मो.: {shop.phoneText}
                  </div>
                )}
                <div style={{ marginTop: 8 }}>
                  {isQuotation ? (
                    <span className="badge badge-warning">
                      कोटेशन / अंदाजपत्रक (QUOTATION — अंतिम बिल नाही)
                    </span>
                  ) : (
                    <span style={{ fontWeight: 700, fontSize: 12, letterSpacing: '0.04em' }}>
                      खरेदी बिल पावती / BILL RECEIPT
                    </span>
                  )}
                </div>
              </div>

              <div className="receipt-meta">
                <div>
                  <div>
                    <strong>ग्राहक (Customer):</strong> {data.customerName}
                  </div>
                  <div>
                    <strong>मोबाईल (Mobile):</strong> {data.customerMobile}
                  </div>
                  {data.customerAddress && (
                    <div>
                      <strong>पत्ता (Address):</strong> {data.customerAddress}
                    </div>
                  )}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div>
                    <strong>{isQuotation ? 'कोटेशन क्र.:' : 'बिल क्र.:'}</strong>{' '}
                    {isQuotation ? data.quotationNumber : data.billNumber}
                  </div>
                  <div>
                    <strong>दिनांक:</strong>{' '}
                    {formatDateTime(isQuotation ? data.quotationDate : data.saleDate)}
                  </div>
                  {!isQuotation && (
                    <div style={{ marginTop: 4 }} className="no-print">
                      <PaymentStatusBadge status={data.paymentStatus} />
                    </div>
                  )}
                </div>
              </div>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>वस्तू (Item)</th>
                      <th className="text-right">प्रमाण</th>
                      <th className="text-right">दर</th>
                      <th className="text-right">रक्कम</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data.items || []).map((item, idx) => (
                      <tr key={item.id || idx}>
                        <td>{idx + 1}</td>
                        <td style={{ fontWeight: 600 }}>
                          {isQuotation ? item.itemName : item.productName}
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
                  <span>{isQuotation ? 'एकूण अंदाजे रक्कम:' : 'एकूण रक्कम:'}</span>
                  <span className="font-mono">{formatCurrency(data.totalAmount)}</span>
                </div>
                {!isQuotation && (
                  <>
                    <div className="receipt-total-row">
                      <span>जमा ({getPaymentModeLabel(data.paymentMode)}):</span>
                      <span className="font-mono" style={{ color: '#047857', fontWeight: 600 }}>
                        {formatCurrency(data.paidAmount)}
                      </span>
                    </div>
                    <div className="receipt-total-row">
                      <span>बाकी (उधार) रक्कम:</span>
                      <span
                        className="font-mono"
                        style={{
                          color: Number(data.pendingAmount) > 0 ? '#b91c1c' : '#047857',
                          fontWeight: 700,
                        }}
                      >
                        {formatCurrency(data.pendingAmount)}
                      </span>
                    </div>
                  </>
                )}
              </div>

              {data.notes && (
                <div style={{ marginTop: 12, fontSize: 12, color: '#475569' }}>
                  <strong>टीप:</strong> {data.notes}
                </div>
              )}

              <div className="receipt-footer">
                {isQuotation ? (
                  <>
                    <div style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>
                      {shop.shopNameMr} ला भेट दिल्याबद्दल धन्यवाद!
                    </div>
                    <div style={{ fontWeight: 600, fontSize: 12, color: '#b45309', marginTop: 2 }}>
                      अतूट नातं एक विश्वासाचं...
                    </div>
                  </>
                ) : (
                  <div style={{ fontWeight: 600, color: '#0f172a' }}>{shop.footerMr}</div>
                )}
                <div style={{ marginTop: 5, fontSize: 11 }}>
                  {isQuotation ? 'Digital Quotation' : 'Digital Bill Pavti'} • {shop.shopNameEn}
                </div>
                <div className="no-print" style={{ marginTop: 4, fontSize: 11 }}>
                  Developed by{' '}
                  <a
                    href={DEVELOPER_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="developer-credit-link-dark"
                  >
                    {DEVELOPER_NAME}
                  </a>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
