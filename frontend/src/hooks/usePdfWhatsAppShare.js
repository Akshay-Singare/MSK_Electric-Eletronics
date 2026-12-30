import { useState } from 'react';
import {
  closePreparedWindow,
  prepareDesktopWhatsAppWindow,
  sharePdfViaWhatsApp,
} from '../utils/shareWhatsAppPdf';

/**
 * Shared hook for downloading PDF documents and sending them via WhatsApp
 * reliably across desktop, Android Chrome, and iPhone Safari.
 */
export function usePdfWhatsAppShare({
  customerMobile,
  whatsappUrlWithPdf,
  downloadPdf,
  createPdfFile,
  pdfSuccessPrefix,
  notify,
}) {
  const [busy, setBusy] = useState(null);
  const [shareState, setShareState] = useState(null);

  const resetShareState = () => setShareState(null);

  const handleDownloadPdf = async () => {
    setBusy('pdf');
    try {
      const { fileName } = await downloadPdf();
      notify?.(`${pdfSuccessPrefix}: ${fileName}`, 'success');
    } catch (err) {
      notify?.(`PDF तयार करताना त्रुटी: ${err.message}`, 'error');
    } finally {
      setBusy(null);
    }
  };

  const handleSendWhatsAppWithPdf = async () => {
    setBusy('whatsapp');
    const preparedWindow = prepareDesktopWhatsAppWindow();
    try {
      const result = await sharePdfViaWhatsApp({
        buildPdfFile: createPdfFile,
        whatsappUrl: whatsappUrlWithPdf,
        customerMobile,
        preparedWindow,
      });

      if (result.status === 'opened') {
        setShareState(result);
        notify?.(
          `PDF डाउनलोड झाली (${result.fileName}). WhatsApp मध्ये फक्त ही PDF फाईल अटॅच करून पाठवा.`,
          'info'
        );
      } else {
        setShareState(result);
        notify?.(
          `PDF डाउनलोड झाली! आता "${customerMobile}" वर WhatsApp उघडण्यासाठी हिरवे बटण दाबा.`,
          'success'
        );
      }
    } catch (err) {
      closePreparedWindow(preparedWindow);
      if (err?.name !== 'AbortError') {
        notify?.(`WhatsApp / PDF उघडताना त्रुटी: ${err.message}`, 'error');
      }
    } finally {
      setBusy(null);
    }
  };

  return {
    busy,
    shareState,
    resetShareState,
    handleDownloadPdf,
    handleSendWhatsAppWithPdf,
  };
}
