import { triggerBlobDownload } from '../../utils/shareWhatsAppPdf';
import { DownloadIcon, WhatsAppIcon } from '../Icons';

/**
 * Shown after PDF generation if a mobile browser expired the share gesture
 * or a strict popup blocker blocked auto-opening WhatsApp.
 * Tapping these buttons runs synchronously inside a fresh user gesture.
 */
export default function WhatsAppReadyBanner({ shareState, title, text, onDismiss, notify }) {
  if (!shareState) return null;

  const { pdfFile, fileName, whatsappUrl, supportsFileShare } = shareState;

  const handleTapShare = async () => {
    try {
      await navigator.share({ files: [pdfFile], title, text });
      onDismiss?.();
    } catch (err) {
      if (err?.name !== 'AbortError') {
        notify?.('Please tap "Open WhatsApp" and attach the downloaded PDF.', 'info');
      }
    }
  };

  return (
    <div
      className="alert alert-info no-print"
      style={{
        marginBottom: 14,
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <div style={{ fontWeight: 600, fontSize: 13 }}>
        PDF तयार आहे ({fileName}). आता खालील बटणावर टॅप करून WhatsApp वर पाठवा:
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {supportsFileShare && (
          <button
            type="button"
            className="btn btn-sm btn-whatsapp"
            onClick={handleTapShare}
          >
            <WhatsAppIcon size={14} />
            Share PDF on WhatsApp
          </button>
        )}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-sm btn-whatsapp"
        >
          <WhatsAppIcon size={14} />
          Open WhatsApp Message
        </a>
        <button
          type="button"
          className="btn btn-sm btn-secondary"
          onClick={() => triggerBlobDownload(pdfFile, fileName)}
        >
          <DownloadIcon size={14} />
          Download PDF Again
        </button>
      </div>
    </div>
  );
}
