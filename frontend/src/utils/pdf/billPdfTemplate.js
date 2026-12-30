import shopLogo from '../../assets/msk-logo.jpg';
import { formatCurrency, formatDateTime, formatQty, getPaymentModeLabel } from '../formatters';
import { resolveShopInfo } from '../shopUtils';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildPaymentsHistoryHtml(payments) {
  if (!Array.isArray(payments) || payments.length === 0) return '';

  const rows = payments
    .map(
      (p, idx) => `
      <tr data-pdf-block="true">
        <td style="padding:7px 8px;border-bottom:1px solid #e2e8f0;color:#475569;">${idx + 1}</td>
        <td style="padding:7px 8px;border-bottom:1px solid #e2e8f0;color:#0f172a;">${escapeHtml(formatDateTime(p.paidAt))}</td>
        <td style="padding:7px 8px;border-bottom:1px solid #e2e8f0;color:#0f172a;">${escapeHtml(getPaymentModeLabel(p.paymentMode))}</td>
        <td style="padding:7px 8px;border-bottom:1px solid #e2e8f0;color:#475569;">${escapeHtml(p.note || '—')}</td>
        <td style="padding:7px 8px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;color:#047857;">${escapeHtml(formatCurrency(p.amount))}</td>
      </tr>`
    )
    .join('');

  return `
    <div data-pdf-block="true" style="margin-top:24px;">
      <div style="font-size:12px;font-weight:700;color:#334155;margin-bottom:8px;letter-spacing:0.02em;">
        पेमेंट इतिहास (Payment History)
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:12px;">
        <thead>
          <tr style="background:#f8fafc;">
            <th style="padding:7px 8px;text-align:left;border-top:1px solid #cbd5e1;border-bottom:1px solid #cbd5e1;width:32px;">#</th>
            <th style="padding:7px 8px;text-align:left;border-top:1px solid #cbd5e1;border-bottom:1px solid #cbd5e1;">दिनांक (Date)</th>
            <th style="padding:7px 8px;text-align:left;border-top:1px solid #cbd5e1;border-bottom:1px solid #cbd5e1;">प्रकार (Mode)</th>
            <th style="padding:7px 8px;text-align:left;border-top:1px solid #cbd5e1;border-bottom:1px solid #cbd5e1;">टीप (Note)</th>
            <th style="padding:7px 8px;text-align:right;border-top:1px solid #cbd5e1;border-bottom:1px solid #cbd5e1;width:110px;">जमा रक्कम</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    </div>
  `;
}

/**
 * Isolated HTML invoice template used exclusively by billPdfGenerator.js.
 * Keeps PDF layout completely independent from app stylesheets to prevent conflicts.
 */
export function buildBillPdfHtml(sale, shopSettings) {
  const shop = resolveShopInfo(shopSettings);
  const shopMr = escapeHtml(shop.shopNameMr);
  const shopEn = escapeHtml(shop.shopNameEn);
  const address = shop.address ? escapeHtml(shop.address) : '';
  const ownerName = shopSettings?.ownerName ? escapeHtml(shopSettings.ownerName) : '';
  const phone = shop.phoneText ? escapeHtml(shop.phoneText) : '';
  const footerMr = escapeHtml(shop.footerMr);

  const contactLine = [ownerName ? `प्रो.: ${ownerName}` : '', phone ? `मो.: ${phone}` : '']
    .filter(Boolean)
    .join('  |  ');

  const rowsHtml = (sale.items || [])
    .map(
      (item, index) => `
      <tr data-pdf-block="true">
        <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;color:#334155;">${index + 1}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#0f172a;">
          ${escapeHtml(item.productName)}
        </td>
        <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:right;color:#0f172a;">
          ${escapeHtml(formatQty(item.quantity))} ${escapeHtml(item.unit)}
        </td>
        <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:right;color:#0f172a;">
          ${escapeHtml(formatCurrency(item.unitPrice))}
        </td>
        <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;color:#0f172a;">
          ${escapeHtml(formatCurrency(item.lineTotal))}
        </td>
      </tr>`
    )
    .join('');

  const isPending = Number(sale.pendingAmount) > 0;
  const noteBlock = sale.notes
    ? `<div data-pdf-block="true" style="margin-top:16px;padding:10px 12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;font-size:12px;color:#334155;">
         <strong>टीप (Note):</strong> ${escapeHtml(sale.notes)}
       </div>`
    : '';

  const paymentsHtml = buildPaymentsHistoryHtml(sale.payments);

  return `
    <div style="width:794px;background:#ffffff;color:#0f172a;font-family:'Noto Sans Devanagari','Nirmala UI','Mangal','Inter',system-ui,sans-serif;padding:36px 42px;box-sizing:border-box;">
      <div data-pdf-block="true" style="text-align:center;border-bottom:2.5px solid #0f172a;padding-bottom:16px;margin-bottom:22px;">
        <img src="${shopLogo}" alt="MSK Electric &amp; Electronics" style="width:130px;height:auto;border-radius:8px;background:#000000;display:block;margin:0 auto 10px;" />
        <div style="font-size:24px;font-weight:700;color:#1d4ed8;line-height:1.3;">${shopMr}</div>
        <div style="font-size:18px;font-weight:700;color:#0f172a;margin-top:2px;">${shopEn}</div>
        ${address ? `<div style="font-size:12px;color:#475569;margin-top:4px;">${address}</div>` : ''}
        ${contactLine ? `<div style="font-size:12px;color:#475569;margin-top:2px;">${contactLine}</div>` : ''}
        <div style="display:inline-block;margin-top:12px;padding:4px 14px;border-radius:999px;background:#eff6ff;border:1px solid #bfdbfe;color:#1d4ed8;font-size:12px;font-weight:700;letter-spacing:0.03em;">
          खरेदी बिल पावती / BILL RECEIPT
        </div>
      </div>

      <div data-pdf-block="true" style="display:flex;justify-content:space-between;align-items:flex-start;gap:24px;margin-bottom:20px;font-size:13px;line-height:1.6;">
        <div>
          <div style="font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:4px;">ग्राहक माहिती (Customer)</div>
          <div style="font-size:15px;font-weight:700;color:#0f172a;">${escapeHtml(sale.customerName)}</div>
          <div style="color:#334155;">मो.: ${escapeHtml(sale.customerMobile)}</div>
          ${sale.customerAddress ? `<div style="color:#334155;">पत्ता: ${escapeHtml(sale.customerAddress)}</div>` : ''}
        </div>
        <div style="text-align:right;">
          <div style="font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:4px;">बिल तपशील (Bill Info)</div>
          <div><strong>बिल क्र.:</strong> ${escapeHtml(sale.billNumber)}</div>
          <div><strong>दिनांक:</strong> ${escapeHtml(formatDateTime(sale.saleDate))}</div>
          <div><strong>पेमेंट प्रकार:</strong> ${escapeHtml(getPaymentModeLabel(sale.paymentMode))}</div>
        </div>
      </div>

      <table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:8px;">
        <thead>
          <tr data-pdf-block="true" style="background:#f1f5f9;">
            <th style="padding:10px 8px;text-align:left;border-top:1px solid #cbd5e1;border-bottom:1px solid #cbd5e1;width:36px;">#</th>
            <th style="padding:10px 8px;text-align:left;border-top:1px solid #cbd5e1;border-bottom:1px solid #cbd5e1;">वस्तू (Item Name)</th>
            <th style="padding:10px 8px;text-align:right;border-top:1px solid #cbd5e1;border-bottom:1px solid #cbd5e1;width:110px;">प्रमाण (Qty)</th>
            <th style="padding:10px 8px;text-align:right;border-top:1px solid #cbd5e1;border-bottom:1px solid #cbd5e1;width:110px;">दर (Rate)</th>
            <th style="padding:10px 8px;text-align:right;border-top:1px solid #cbd5e1;border-bottom:1px solid #cbd5e1;width:120px;">रक्कम (Total)</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>

      <div data-pdf-block="true" style="margin-top:20px;margin-left:auto;width:300px;font-size:13px;">
        <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:17px;font-weight:800;border-top:2px solid #0f172a;border-bottom:1px solid #cbd5e1;">
          <span>एकूण रक्कम:</span>
          <span>${escapeHtml(formatCurrency(sale.totalAmount))}</span>
        </div>
        <div style="display:flex;justify-content:space-between;padding:6px 0;color:#047857;font-weight:600;">
          <span>जमा रक्कम (Paid):</span>
          <span>${escapeHtml(formatCurrency(sale.paidAmount))}</span>
        </div>
        <div style="display:flex;justify-content:space-between;padding:6px 0;font-weight:700;color:${isPending ? '#b91c1c' : '#047857'};">
          <span>बाकी (उधार) रक्कम:</span>
          <span>${escapeHtml(formatCurrency(sale.pendingAmount))}</span>
        </div>
      </div>

      ${noteBlock}
      ${paymentsHtml}

      <div data-pdf-block="true" style="margin-top:38px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-end;font-size:12px;color:#475569;">
          <div>${isPending ? 'कृपया बाकी रक्कम वेळेवर जमा करावी.' : 'सर्व रक्कम पूर्ण जमा झाली आहे.'}</div>
          <div style="text-align:center;min-width:170px;">
            <div style="border-top:1px solid #64748b;padding-top:6px;font-weight:600;color:#0f172a;">अधिकृत स्वाक्षरी / शिक्का</div>
            <div>${shopEn}</div>
          </div>
        </div>

        <div style="margin-top:22px;padding-top:14px;border-top:1px dashed #cbd5e1;text-align:center;">
          <div style="font-size:13px;font-weight:600;color:#0f172a;">${footerMr}</div>
          <div style="font-size:11px;color:#64748b;margin-top:4px;">Digital Bill Pavti • ${shopEn}</div>
        </div>
      </div>
    </div>
  `;
}
