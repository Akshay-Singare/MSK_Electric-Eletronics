import { useEffect, useRef } from 'react';
import { triggerBlobDownload } from '../../utils/shareWhatsAppPdf';
import { DownloadIcon, WhatsAppIcon } from '../Icons';

/**
 * Shown right after async PDF rendering if a mobile browser (like iOS Safari)
 * requires a fresh zero-await tap to launch the WhatsApp share sheet with the PDF attached.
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
        notify?.('कृपया "Download PDF" करून "Open Chat" मध्ये अटॅच करा.', 'info');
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
        PDF तयार आहे ({fileName}).
        {customerMobile ? ` (${customerMobile})` : ''} आता खालील बटण दाबून पाठवा:
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {supportsFileShare && (
          <button
            type="button"
            className="btn btn-sm btn-whatsapp"
            onClick={handleTapShare}
          >
            <WhatsAppIcon size={15} />
            Share PDF + Message (WhatsApp)
          </button>
        )}

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`btn btn-sm ${supportsFileShare ? 'btn-secondary' : 'btn-whatsapp'}`}
        >
          <WhatsAppIcon size={14} />
          Open Chat Only{customerMobile ? ` (${customerMobile})` : ''}
        </a>

        <button
          type="button"
          className="btn btn-sm btn-secondary"
          onClick={() => triggerBlobDownload(pdfFile, fileName)}
        >
          <DownloadIcon size={14} />
          Download PDF
        </button>
      </div>
    </div>
  );
}
