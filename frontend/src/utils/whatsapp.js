import { formatCurrency, formatDateOnly, getPaymentModeLabel } from './formatters';
import { resolveShopInfo } from './shopUtils';

function normalizeIndianPhone(mobile) {
  const digits = String(mobile || '').replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return digits;
  return digits;
}

function getWebsiteUrl() {
  if (typeof window === 'undefined' || !window.location?.origin) return '';
  return window.location.origin;
}

function appendShopFooter(lines, shop) {
  const websiteUrl = getWebsiteUrl();
  if (shop.address || shop.phoneText || websiteUrl) {
    lines.push('');
    if (shop.address) {
      lines.push(`पत्ता: ${shop.address}`);
    }
    if (shop.phoneText) {
      lines.push(`संपर्क: ${shop.phoneText}`);
    }
    if (websiteUrl) {
      lines.push(`वेबसाइट: ${websiteUrl}`);
    }
  }
  lines.push('', shop.footerMr);
}

/**
 * Builds a clean, polite Marathi WhatsApp greeting message.
 * Intentionally avoids 4-byte Unicode emojis so WhatsApp Web/Desktop
 * never displays replacement diamond () characters.
 */
export function buildMarathiBillMessage(sale, shopSettings, { pdfIncluded = false } = {}) {
  const shop = resolveShopInfo(shopSettings);
  const customerName = sale?.customerName || 'ग्राहक';
  const lines = [
    `*नमस्कार ${customerName} जी,*`,
    '',
    `*${shop.shopNameMr}* (${shop.shopNameEn}) तर्फे आपले हार्दिक स्वागत आहे!`,
    'आपण आमच्या दुकानातून खरेदी केल्याबद्दल खूप खूप धन्यवाद.',
    '',
    '*बिल पावती तपशील:*',
    `बिल क्र.: *${sale.billNumber}*`,
    `दिनांक: ${formatDateOnly(sale.saleDate)}`,
    `एकूण रक्कम: *${formatCurrency(sale.totalAmount)}*`,
    `जमा रक्कम: ${formatCurrency(sale.paidAmount)} (${getPaymentModeLabel(sale.paymentMode)})`,
  ];

  if (Number(sale.pendingAmount) > 0) {
    lines.push(`बाकी (उधार) रक्कम: *${formatCurrency(sale.pendingAmount)}*`);
  } else {
    lines.push('पेमेंट स्थिती: *पूर्ण रक्कम जमा झाली आहे.*');
  }

  if (pdfIncluded) {
    lines.push('', 'आपली सविस्तर बिल पावती या मेसेजसोबत *PDF स्वरूपात* जोडली आहे.');
  }

  if (sale.notes) {
    lines.push(`टीप: ${sale.notes}`);
  }

  appendShopFooter(lines, shop);
  return lines.join('\n');
}

export function buildWhatsAppBillUrl(sale, shopSettings, options = {}) {
  const phone = normalizeIndianPhone(sale.customerMobile);
  const message = buildMarathiBillMessage(sale, shopSettings, options);
  return `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
}

export function buildSaleReminderUrl(sale, shopSettings) {
  const shop = resolveShopInfo(shopSettings);
  const phone = normalizeIndianPhone(sale.customerMobile);
  const lines = [
    `*नमस्कार ${sale.customerName || 'ग्राहक'} जी,*`,
    '',
    `*${shop.shopNameMr}* (${shop.shopNameEn}) कडून नम्र स्मरणपत्र.`,
    `आपल्या *${sale.billNumber}* (दिनांक: ${formatDateOnly(sale.saleDate)}) या बिलाची खालील रक्कम बाकी आहे:`,
    '',
    `एकूण रक्कम: ${formatCurrency(sale.totalAmount)}`,
    `जमा रक्कम: ${formatCurrency(sale.paidAmount)}`,
    `*बाकी (उधार) रक्कम: ${formatCurrency(sale.pendingAmount)}*`,
    '',
    'कृपया आपल्या सोयीनुसार ही बाकी रक्कम लवकर जमा करावी ही विनंती.',
    'आपण रक्कम आधीच जमा केली असल्यास कृपया हा मेसेज दुर्लक्षित करावा.',
  ];
  appendShopFooter(lines, shop);
  return `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildCustomerReminderUrl(customer, shopSettings) {
  const shop = resolveShopInfo(shopSettings);
  const phone = normalizeIndianPhone(customer.mobile);
  const lines = [
    `*नमस्कार ${customer.name || 'ग्राहक'} जी,*`,
    '',
    `*${shop.shopNameMr}* (${shop.shopNameEn}) कडून नम्र स्मरणपत्र.`,
    'आमच्या दुकानातील आपल्या खात्यावर खालील रक्कम बाकी (उधार) आहे:',
    '',
    `*एकूण बाकी रक्कम: ${formatCurrency(customer.pendingBalance)}*`,
    '',
    'कृपया आपल्या सोयीनुसार ही बाकी रक्कम लवकर जमा करावी ही विनंती.',
    'आपण रक्कम आधीच जमा केली असल्यास कृपया हा मेसेज दुर्लक्षित करावा.',
  ];
  appendShopFooter(lines, shop);
  return `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildMarathiQuotationMessage(quotation, shopSettings, { pdfIncluded = false } = {}) {
  const shop = resolveShopInfo(shopSettings);
  const websiteUrl = getWebsiteUrl();
  const lines = [
    `*नमस्कार ${quotation.customerName || 'ग्राहक'} जी,*`,
    '',
    `*${shop.shopNameMr}* (${shop.shopNameEn}) तर्फे आपले स्वागत आहे.`,
    'आपल्या विचारणेनुसार अंदाजे कोटेशन (Estimate) तपशील खालीलप्रमाणे:',
    '',
    `कोटेशन क्र.: *${quotation.quotationNumber}*`,
    `दिनांक: ${formatDateOnly(quotation.quotationDate)}`,
    `*एकूण अंदाजे रक्कम: ${formatCurrency(quotation.totalAmount)}*`,
  ];

  if (pdfIncluded) {
    lines.push('', 'आपले सविस्तर कोटेशन या मेसेजसोबत *PDF स्वरूपात* जोडले आहे.');
  }

  lines.push('', '*टीप:* हे केवळ अंदाजपत्रक आहे, अंतिम बिल नाही.');
  if (quotation.notes) {
    lines.push(`अतिरिक्त टीप: ${quotation.notes}`);
  }

  if (shop.address || shop.phoneText || websiteUrl) {
    lines.push('');
    if (shop.address) {
      lines.push(`पत्ता: ${shop.address}`);
    }
    if (shop.phoneText) {
      lines.push(`संपर्क: ${shop.phoneText}`);
    }
    if (websiteUrl) {
      lines.push(`वेबसाइट: ${websiteUrl}`);
    }
  }
  lines.push('', `${shop.shopNameMr} ला भेट दिल्याबद्दल धन्यवाद!`, 'अतूट नातं एक विश्वासाचं...');
  return lines.join('\n');
}

export function buildWhatsAppQuotationUrl(quotation, shopSettings, options = {}) {
  const phone = normalizeIndianPhone(quotation.customerMobile);
  const message = buildMarathiQuotationMessage(quotation, shopSettings, options);
  return `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
}
