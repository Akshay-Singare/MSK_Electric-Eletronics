import {
  createPdfFileFromHtml,
  downloadPdfFromHtml,
  sanitizePdfFilePart,
} from './pdfEngine';
import { buildQuotationPdfHtml } from './quotationPdfTemplate';

export function getQuotationPdfFileName(quotation) {
  const qtnNo = sanitizePdfFilePart(quotation?.quotationNumber) || 'Quotation';
  const customer = sanitizePdfFilePart(quotation?.customerName);
  return customer ? `${qtnNo}_${customer}.pdf` : `${qtnNo}.pdf`;
}

export function downloadQuotationPdf(quotation, shopSettings) {
  return downloadPdfFromHtml(
    buildQuotationPdfHtml(quotation, shopSettings),
    getQuotationPdfFileName(quotation)
  );
}

export function createQuotationPdfFile(quotation, shopSettings) {
  return createPdfFileFromHtml(
    buildQuotationPdfHtml(quotation, shopSettings),
    getQuotationPdfFileName(quotation)
  );
}
