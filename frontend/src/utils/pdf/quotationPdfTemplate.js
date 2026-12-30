import shopLogo from '../../assets/msk-logo.jpg';
import { formatCurrency, formatDateTime, formatQty } from '../formatters';
import { resolveShopInfo } from '../shopUtils';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Isolated HTML quotation template used exclusively by quotationPdfGenerator.js.
 * Clearly labeled as a Quotation/Estimate so it is never confused with a final bill.
 */
export function buildQuotationPdfHtml(quotation, shopSettings) {
  const shop = resolveShopInfo(shopSettings);
  const shopMr = escapeHtml(shop.shopNameMr);
  const shopEn = escapeHtml(shop.shopNameEn);
  const address = shop.address ? escapeHtml(shop.address) : '';
  const ownerName = shopSettings?.ownerName ? escapeHtml(shopSettings.ownerName) : '';
  const phone = shop.phoneText ? escapeHtml(shop.phoneText) : '';
  const quotationFooterLine1 = `${shopMr} ला भेट दिल्याबद्दल धन्यवाद!`;
  const quotationFooterLine2 = 'अतूट नातं एक विश्वासाचं...';

  const contactLine = [ownerName ? `प्रो.: ${ownerName}` : '', phone ? `मो.: ${phone}` : '']
    .filter(Boolean)
    .join('  |  ');

  const rowsHtml = (quotation.items || [])
    .map(
      (item, idx) => `
      <tr data-pdf-block="true">
        <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;color:#334155;">${idx + 1}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#0f172a;">
          ${escapeHtml(item.itemName)}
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

  const noteBlock = quotation.notes
    ? `<div data-pdf-block="true" style="margin-top:16px;padding:10px 12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;font-size:12px;color:#334155;">
         <strong>टीप (Note):</strong> ${escapeHtml(quotation.notes)}
       </div>`
    : '';

  return `
    <div style="width:794px;background:#ffffff;color:#0f172a;font-family:'Noto Sans Devanagari','Nirmala UI','Mangal','Inter',system-ui,sans-serif;padding:36px 42px;box-sizing:border-box;">
      <div data-pdf-block="true" style="text-align:center;border-bottom:2.5px solid #d97706;padding-bottom:16px;margin-bottom:22px;">
        <img src="${shopLogo}" alt="MSK Electric &amp; Electronics" style="width:130px;height:auto;border-radius:8px;background:#000000;display:block;margin:0 auto 10px;" />
        <div style="font-size:24px;font-weight:700;color:#1d4ed8;line-height:1.3;">${shopMr}</div>
        <div style="font-size:18px;font-weight:700;color:#0f172a;margin-top:2px;">${shopEn}</div>
        ${address ? `<div style="font-size:12px;color:#475569;margin-top:4px;">${address}</div>` : ''}
        ${contactLine ? `<div style="font-size:12px;color:#475569;margin-top:2px;">${contactLine}</div>` : ''}
        <div style="display:inline-block;margin-top:12px;padding:4px 14px;border-radius:999px;background:#fffbeb;border:1px solid #fcd34d;color:#b45309;font-size:12px;font-weight:700;letter-spacing:0.03em;">
          कोटेशन / अंदाजपत्रक (QUOTATION — हे अंतिम बिल नाही)
        </div>
      </div>

      <div data-pdf-block="true" style="display:flex;justify-content:space-between;align-items:flex-start;gap:24px;margin-bottom:20px;font-size:13px;line-height:1.6;">
        <div>
          <div style="font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:4px;">ग्राहक माहिती (Customer)</div>
          <div style="font-size:15px;font-weight:700;color:#0f172a;">${escapeHtml(quotation.customerName)}</div>
          <div style="color:#334155;">मो.: ${escapeHtml(quotation.customerMobile)}</div>
          ${quotation.customerAddress ? `<div style="color:#334155;">पत्ता: ${escapeHtml(quotation.customerAddress)}</div>` : ''}
        </div>
        <div style="text-align:right;">
          <div style="font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:4px;">कोटेशन तपशील</div>
          <div><strong>कोटेशन क्र.:</strong> ${escapeHtml(quotation.quotationNumber)}</div>
          <div><strong>दिनांक:</strong> ${escapeHtml(formatDateTime(quotation.quotationDate))}</div>
        </div>
      </div>

      <table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:8px;">
        <thead>
          <tr data-pdf-block="true" style="background:#f1f5f9;">
            <th style="padding:10px 8px;text-align:left;border-top:1px solid #cbd5e1;border-bottom:1px solid #cbd5e1;width:36px;">#</th>
            <th style="padding:10px 8px;text-align:left;border-top:1px solid #cbd5e1;border-bottom:1px solid #cbd5e1;">वस्तू (Item Name)</th>
            <th style="padding:10px 8px;text-align:right;border-top:1px solid #cbd5e1;border-bottom:1px solid #cbd5e1;width:110px;">प्रमाण (Qty)</th>
            <th style="padding:10px 8px;text-align:right;border-top:1px solid #cbd5e1;border-bottom:1px solid #cbd5e1;width:110px;">अंदाजे दर</th>
            <th style="padding:10px 8px;text-align:right;border-top:1px solid #cbd5e1;border-bottom:1px solid #cbd5e1;width:120px;">रक्कम (Total)</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>

      <div data-pdf-block="true" style="margin-top:20px;margin-left:auto;width:310px;font-size:13px;">
        <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:17px;font-weight:800;border-top:2px solid #0f172a;border-bottom:2px solid #0f172a;">
          <span>एकूण अंदाजे रक्कम:</span>
          <span>${escapeHtml(formatCurrency(quotation.totalAmount))}</span>
        </div>
      </div>

      ${noteBlock}

      <div data-pdf-block="true" style="margin-top:28px;padding:10px 12px;background:#fffbeb;border:1px solid #fde68a;border-radius:6px;font-size:12px;color:#92400e;">
        * हे केवळ अंदाजपत्रक (Quotation) आहे, अंतिम बिल नाही. बाजारातील दरांनुसार किमती बदलू शकतात.
      </div>

      <div data-pdf-block="true" style="margin-top:26px;padding-top:14px;border-top:1px dashed #cbd5e1;text-align:center;">
        <div style="font-size:14px;font-weight:700;color:#0f172a;">${quotationFooterLine1}</div>
        <div style="font-size:13px;font-weight:600;color:#b45309;margin-top:3px;">${quotationFooterLine2}</div>
        <div style="font-size:11px;color:#64748b;margin-top:6px;">Digital Quotation • ${shopEn}</div>
      </div>
    </div>
  `;
}
