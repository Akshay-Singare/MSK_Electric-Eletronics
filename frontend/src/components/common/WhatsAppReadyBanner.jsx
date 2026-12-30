import { useEffect, useRef } from 'react';
import { invokeNativeFileShare, triggerBlobDownload } from '../../utils/shareWhatsAppPdf';
import { CloseIcon, DownloadIcon, WhatsAppIcon } from '../Icons';

/**
 * Shown when a mobile browser requires a fresh zero-await tap to launch the native
 * WhatsApp share sheet with the PDF attached, or when direct file sharing is unavailable
 * (e.g. plain HTTP LAN URL or in-app WebView).
 */
export default function WhatsAppReadyBanner({ shareState, title, text, onDismiss, notify }) {
  const bannerRef = useRef(null);

  useEffect(() => {
    if (shareState) {
      bannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [shareState]);

  if (!shareState) return null;

  const {
    pdfFile,
    fileName,
    whatsappUrl,
    customerMobile,
    supportsFileShare,
    isSecure,
    reason,
  } = shareState;

  const handleTapShare = async ({ pdfOnly = false } = {}) => {
    try {
      const result = await invokeNativeFileShare({ pdfFile, title, text, pdfOnly });
      onDismiss?.();
      if (!pdfOnly && result?.mode === 'pdf_only') {
        notify?.('मेसेजसोबत शेअर करता आले नाही, त्यामुळे फक्त PDF शेअर केली आहे.', 'info');
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        notify?.('कृपया "Download PDF" करून WhatsApp मध्ये अटॅच करा.', 'info');
      }
    }
  };

  let heading = `PDF तयार आहे (${fileName}).${customerMobile ? ` (${customerMobile})` : ''} आता खालील बटण दाबून पाठवा:`;
  let helperNote = '';

  if (reason === 'insecure_context' || (!supportsFileShare && isSecure === false)) {
    heading = `PDF तयार आहे (${fileName}).`;
    helperNote =
      'थेट PDF + मेसेज WhatsApp शेअर करण्यासाठी कृपया HTTPS (Vercel) लिंक किंवा Chrome वापरा. सध्या खालील बटणाने WhatsApp चॅट उघडा किंवा PDF डाउनलोड करा.';
  } else if (reason === 'unsupported') {
    heading = `PDF तयार आहे (${fileName}).`;
    helperNote =
      'हा ब्राउझर थेट PDF शेअर सपोर्ट करत नाही (उदा. In-app ब्राउझर). कृपया Chrome / Safari मध्ये उघडा, किंवा खालील बटणाने PDF डाउनलोड करून WhatsApp चॅटमध्ये पाठवा.';
  }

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
        position: 'relative',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <div style={{ fontWeight: 700, fontSize: 13 }}>{heading}</div>
        {onDismiss && (
          <button
            type="button"
            className="btn btn-sm btn-ghost btn-icon"
            onClick={onDismiss}
            aria-label="Dismiss"
            title="Dismiss"
            style={{ color: '#14532d', padding: 2 }}
          >
            <CloseIcon size={14} />
          </button>
        )}
      </div>

      {helperNote && (
        <div style={{ fontSize: 12, color: '#166534', lineHeight: 1.5 }}>{helperNote}</div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {supportsFileShare && (
          <>
            <button
              type="button"
              className="btn btn-sm btn-whatsapp"
              onClick={() => handleTapShare({ pdfOnly: false })}
            >
              <WhatsAppIcon size={15} />
              Share PDF + Message (WhatsApp)
            </button>

            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => handleTapShare({ pdfOnly: true })}
            >
              <WhatsAppIcon size={14} />
              Share PDF Only
            </button>
          </>
        )}

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`btn btn-sm ${supportsFileShare ? 'btn-secondary' : 'btn-whatsapp'}`}
        >
          <WhatsAppIcon size={14} />
          Open WhatsApp Chat{customerMobile ? ` (${customerMobile})` : ''}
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
