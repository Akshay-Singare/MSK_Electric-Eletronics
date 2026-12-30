import { useState } from 'react';

/**
 * Shared hook for downloading bill/quotation PDFs from preview modals.
 */
export function usePdfWhatsAppShare(share, notify) {
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const handleDownloadPdf = async () => {
    setDownloadingPdf(true);
    try {
      const { fileName } = await share.downloadPdf();
      notify?.(`${share.pdfSuccessPrefix}: ${fileName}`, 'success');
    } catch (err) {
      notify?.(`PDF तयार करताना त्रुटी: ${err.message}`, 'error');
    } finally {
      setDownloadingPdf(false);
    }
  };

  return {
    downloadingPdf,
    handleDownloadPdf,
  };
}
