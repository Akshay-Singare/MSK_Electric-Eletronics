import { createBillPdfFile, downloadBillPdf } from './pdf/billPdfGenerator';
import { createQuotationPdfFile, downloadQuotationPdf } from './pdf/quotationPdfGenerator';
import {
  buildMarathiBillMessage,
  buildMarathiQuotationMessage,
  buildWhatsAppBillUrl,
  buildWhatsAppQuotationUrl,
} from './whatsapp';

/**
 * Single source of truth for building WhatsApp + PDF share configs for Bills and Quotations.
 * Every table, modal, and button uses these builders so PDF generation and Marathi message
 * content stay completely synchronized across the entire app.
 */
function createEmptyShare(label, pdfSuccessPrefix) {
  const fail = async () => {
    throw new Error(`${label} not loaded`);
  };
  return {
    title: '',
    message: '',
    whatsappUrl: '',
    directWhatsappUrl: '',
    customerMobile: '',
    createPdfFile: fail,
    downloadPdf: fail,
    pdfSuccessPrefix,
  };
}

export function getDesktopWhatsAppToast(fileName) {
  return `PDF डाउनलोड झाली (${fileName}). WhatsApp मध्ये ही PDF अटॅच करून पाठवा.`;
}

export function buildBillWhatsAppShare(sale, shopSettings) {
  const prefix = 'PDF बिल पावती डाउनलोड झाली';
  if (!sale) return createEmptyShare('Bill', prefix);

  return {
    title: `Bill ${sale.billNumber}`,
    message: buildMarathiBillMessage(sale, shopSettings, { pdfIncluded: true }),
    whatsappUrl: buildWhatsAppBillUrl(sale, shopSettings, { pdfIncluded: true }),
    directWhatsappUrl: buildWhatsAppBillUrl(sale, shopSettings, { pdfIncluded: false }),
    customerMobile: sale.customerMobile,
    createPdfFile: () => createBillPdfFile(sale, shopSettings),
    downloadPdf: () => downloadBillPdf(sale, shopSettings),
    pdfSuccessPrefix: prefix,
  };
}

export function buildQuotationWhatsAppShare(quotation, shopSettings) {
  const prefix = 'Quotation PDF डाउनलोड झाली';
  if (!quotation) return createEmptyShare('Quotation', prefix);

  return {
    title: `Quotation ${quotation.quotationNumber}`,
    message: buildMarathiQuotationMessage(quotation, shopSettings, { pdfIncluded: true }),
    whatsappUrl: buildWhatsAppQuotationUrl(quotation, shopSettings, { pdfIncluded: true }),
    directWhatsappUrl: buildWhatsAppQuotationUrl(quotation, shopSettings, { pdfIncluded: false }),
    customerMobile: quotation.customerMobile,
    createPdfFile: () => createQuotationPdfFile(quotation, shopSettings),
    downloadPdf: () => downloadQuotationPdf(quotation, shopSettings),
    pdfSuccessPrefix: prefix,
  };
}
