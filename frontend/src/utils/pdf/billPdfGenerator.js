import { buildBillPdfHtml } from './billPdfTemplate';
import {
  createPdfFileFromHtml,
  downloadPdfFromHtml,
  sanitizePdfFilePart,
} from './pdfEngine';

export function getBillPdfFileName(sale) {
  const billNo = sanitizePdfFilePart(sale?.billNumber) || 'Bill';
  const customer = sanitizePdfFilePart(sale?.customerName);
  return customer ? `${billNo}_${customer}.pdf` : `${billNo}.pdf`;
}

export function downloadBillPdf(sale, shopSettings) {
  return downloadPdfFromHtml(buildBillPdfHtml(sale, shopSettings), getBillPdfFileName(sale));
}

export function createBillPdfFile(sale, shopSettings) {
  return createPdfFileFromHtml(buildBillPdfHtml(sale, shopSettings), getBillPdfFileName(sale));
}
