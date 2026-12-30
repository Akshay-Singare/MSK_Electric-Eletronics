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
export function getDesktopWhatsAppToast(fileName) {
  return `PDF डाउनलोड झाली (${fileName}). WhatsApp मध्ये ही PDF अटॅच करून पाठवा.`;
}

export function buildBillWhatsAppShare(sale, shopSettings) {
  if (!sale) {
    return {
      title: '',
      message: '',
      whatsappUrl: '',
      directWhatsappUrl: '',
      customerMobile: '',
      createPdfFile: async () => {
        throw new Error('Bill not loaded');
      },
      downloadPdf: async () => {
        throw new Error('Bill not loaded');
      },
      pdfSuccessPrefix: 'PDF बिल पावती डाउनलोड झाली',
    };
  }

  return {
    title: `Bill ${sale.billNumber}`,
    message: buildMarathiBillMessage(sale, shopSettings, { pdfIncluded: true }),
    whatsappUrl: buildWhatsAppBillUrl(sale, shopSettings, { pdfIncluded: true }),
    directWhatsappUrl: buildWhatsAppBillUrl(sale, shopSettings, { pdfIncluded: false }),
    customerMobile: sale.customerMobile,
    createPdfFile: () => createBillPdfFile(sale, shopSettings),
    downloadPdf: () => downloadBillPdf(sale, shopSettings),
    pdfSuccessPrefix: 'PDF बिल पावती डाउनलोड झाली',
  };
}

export function buildQuotationWhatsAppShare(quotation, shopSettings) {
  if (!quotation) {
    return {
      title: '',
      message: '',
      whatsappUrl: '',
      directWhatsappUrl: '',
      customerMobile: '',
      createPdfFile: async () => {
        throw new Error('Quotation not loaded');
      },
      downloadPdf: async () => {
        throw new Error('Quotation not loaded');
      },
      pdfSuccessPrefix: 'Quotation PDF डाउनलोड झाली',
    };
  }

  return {
    title: `Quotation ${quotation.quotationNumber}`,
    message: buildMarathiQuotationMessage(quotation, shopSettings, { pdfIncluded: true }),
    whatsappUrl: buildWhatsAppQuotationUrl(quotation, shopSettings, { pdfIncluded: true }),
    directWhatsappUrl: buildWhatsAppQuotationUrl(quotation, shopSettings, { pdfIncluded: false }),
    customerMobile: quotation.customerMobile,
    createPdfFile: () => createQuotationPdfFile(quotation, shopSettings),
    downloadPdf: () => downloadQuotationPdf(quotation, shopSettings),
    pdfSuccessPrefix: 'Quotation PDF डाउनलोड झाली',
  };
}
