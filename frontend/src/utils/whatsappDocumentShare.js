import { downloadBillPdf } from './pdf/billPdfGenerator';
import { downloadQuotationPdf } from './pdf/quotationPdfGenerator';
import {
  buildPublicBillUrl,
  buildPublicQuotationUrl,
  buildWhatsAppBillUrl,
  buildWhatsAppQuotationUrl,
} from './whatsapp';

/**
 * Single source of truth for building WhatsApp PDF-link share configs and PDF downloaders
 * for Bills and Quotations across every table, modal, and button.
 */
function createEmptyShare(label, pdfSuccessPrefix) {
  return {
    whatsappUrl: '',
    customerMobile: '',
    publicPdfUrl: '',
    hasPublicPdfLink: false,
    downloadPdf: async () => {
      throw new Error(`${label} not loaded`);
    },
    pdfSuccessPrefix,
  };
}

export function buildBillWhatsAppShare(sale, shopSettings) {
  const prefix = 'PDF बिल पावती डाउनलोड झाली';
  if (!sale) return createEmptyShare('Bill', prefix);

  const publicPdfUrl = buildPublicBillUrl(sale);
  return {
    whatsappUrl: buildWhatsAppBillUrl(sale, shopSettings),
    customerMobile: sale.customerMobile,
    publicPdfUrl,
    hasPublicPdfLink: Boolean(publicPdfUrl),
    downloadPdf: () => downloadBillPdf(sale, shopSettings),
    pdfSuccessPrefix: prefix,
  };
}

export function buildQuotationWhatsAppShare(quotation, shopSettings) {
  const prefix = 'Quotation PDF डाउनलोड झाली';
  if (!quotation) return createEmptyShare('Quotation', prefix);

  const publicPdfUrl = buildPublicQuotationUrl(quotation);
  return {
    whatsappUrl: buildWhatsAppQuotationUrl(quotation, shopSettings),
    customerMobile: quotation.customerMobile,
    publicPdfUrl,
    hasPublicPdfLink: Boolean(publicPdfUrl),
    downloadPdf: () => downloadQuotationPdf(quotation, shopSettings),
    pdfSuccessPrefix: prefix,
  };
}
