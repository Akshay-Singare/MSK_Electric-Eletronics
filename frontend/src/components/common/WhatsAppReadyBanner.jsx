import { useEffect, useRef } from 'react';
import { triggerBlobDownload } from '../../utils/shareWhatsAppPdf';
import { DownloadIcon, WhatsAppIcon } from '../Icons';

/**
 * Displayed right after PDF generation so the owner has instant, zero-await buttons:
 * - Open WhatsApp directly to the exact customer phone number (real <a> link, never blocked)
 * - Share the generated PDF file via the mobile OS share sheet (fresh user gesture)
 */
export default function WhatsAppReadyBanner({ shareState, title, text, onDismiss, notify }) {
  const bannerRef = useRef(null);

  useEffect(() => {
    if (shareState) {
      bannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [shareState]);

  if (!shareState) return null;

  const { pdfFile, fileName, whatsappUrl, customerMobile, supportsFileShare } = shareState;

  const handleTapShare = async () => {
    try {
      await navigator.share({ files: [pdfFile], title, text });
      onDismiss?.();
    } catch (err) {
      if (err?.name !== 'AbortError') {
        notify?.('कृपया "Open WhatsApp" दाबून डाउनलोड झालेली PDF अटॅच करा.', 'info');
      }
    }
  };

  return (
    <div
      ref={bannerRef}
      className="alert alert-info no-print"
      style={{
        marginBottom: 14,
        flexDirection: 'column',
        gap: 10,
        borderColor: '#86efac',
        background: '#f0fdf4',
        color: '#14532d',
      }}
    >
      <div style={{ fontWeight: 700, fontSize: 13 }}>
        PDF डाउनलोड झाली आहे ({fileName}).
        {customerMobile ? ` आता ${customerMobile} ला पाठवण्यासाठी खालील बटण दाबा:` : ''}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-sm btn-whatsapp"
        >
          <WhatsAppIcon size={15} />
          Open WhatsApp{customerMobile ? ` (${customerMobile})` : ''}
        </a>

        {supportsFileShare && (
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={handleTapShare}
          >
            <WhatsAppIcon size={14} />
            Share PDF File (WhatsApp)
          </button>
        )}

        <button
          type="button"
          className="btn btn-sm btn-secondary"
          onClick={() => triggerBlobDownload(pdfFile, fileName)}
        >
          <DownloadIcon size={14} />
          Download Again
        </button>
      </div>
      <div style={{ fontSize: 11.5, color: '#166534' }}>
        टीप: <strong>Open WhatsApp</strong> थेट त्या ग्राहकाच्या नंबरवर मराठी मेसेजसह उघडेल — तिथे 📎 मधून डाउनलोड केलेली PDF अटॅच करा, किंवा <strong>Share PDF File</strong> दाबून थेट PDF शेअर करा.
      </div>
    </div>
  );
}
