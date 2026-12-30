import { useState } from 'react';
import {
  closePreparedWindow,
  prepareDesktopWhatsAppWindow,
  sharePdfViaWhatsApp,
} from '../utils/shareWhatsAppPdf';
import { getDesktopWhatsAppToast } from '../utils/whatsappDocumentShare';

/**
 * Shared hook for downloading PDF documents and sending the PDF + Marathi message
 * (including public PDF link when available) via WhatsApp across mobile and desktop.
 */
export function usePdfWhatsAppShare(share, notify, { onNeedsTap } = {}) {
  const [busy, setBusy] = useState(null);
  const [shareState, setShareState] = useState(null);

  const resetShareState = () => {
    setShareState(null);
    onNeedsTap?.(null);
  };

  const handleDownloadPdf = async () => {
    setBusy('pdf');
    try {
      const { fileName } = await share.downloadPdf();
      notify?.(`${share.pdfSuccessPrefix}: ${fileName}`, 'success');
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
        buildPdfFile: share.createPdfFile,
        whatsappUrl: share.whatsappUrl,
        customerMobile: share.customerMobile,
        title: share.title,
        text: share.message,
        preparedWindow,
      });

      if (result.status === 'shared' || result.status === 'cancelled') {
        setShareState(null);
        onNeedsTap?.(null);
      } else if (result.status === 'opened') {
        setShareState(null);
        onNeedsTap?.(null);
        notify?.(getDesktopWhatsAppToast(result.fileName), 'info');
      } else {
        setShareState(result);
        onNeedsTap?.({ shareState: result, title: share.title, text: share.message });
        notify?.('PDF तयार आहे! हिरवे बटण दाबून WhatsApp वर PDF व मेसेज पाठवा.', 'success');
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
