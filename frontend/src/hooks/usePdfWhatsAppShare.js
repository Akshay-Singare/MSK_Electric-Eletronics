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
  title,
  messageWithPdf,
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
        title,
        text: messageWithPdf,
        preparedWindow,
      });

      if (result.status === 'opened') {
        setShareState(null);
        notify?.(
          `PDF डाउनलोड झाली (${result.fileName}). WhatsApp मध्ये फक्त ही PDF फाईल अटॅच करून पाठवा.`,
          'info'
        );
      } else if (result.status === 'needs_tap') {
        setShareState(result);
        notify?.('PDF तयार आहे! खालील हिरव्या बटणावर टॅप करून WhatsApp उघडा.', 'info');
      } else if (result.status === 'shared') {
        setShareState(null);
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
