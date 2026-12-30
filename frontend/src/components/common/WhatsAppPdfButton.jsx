import { usePdfWhatsAppShare } from '../../hooks/usePdfWhatsAppShare';
import { WhatsAppIcon } from '../Icons';

/**
 * Reusable icon button powered by `usePdfWhatsAppShare` and `whatsappDocumentShare`.
 * Always sends the PDF + Marathi message (plus public PDF link when available).
 */
export default function WhatsAppPdfButton({
  share,
  notify,
  onNeedsTap,
  className = 'btn btn-sm btn-whatsapp btn-icon',
  buttonTitle = 'Send PDF + Marathi message on WhatsApp',
  size = 14,
}) {
  const { busy, handleSendWhatsAppWithPdf } = usePdfWhatsAppShare(share, notify, {
    onNeedsTap,
  });
  const isBusy = busy === 'whatsapp';

  return (
    <button
      type="button"
      className={className}
      disabled={isBusy}
      aria-busy={isBusy}
      title={isBusy ? 'PDF तयार होत आहे...' : buttonTitle}
      aria-label={buttonTitle}
      onClick={handleSendWhatsAppWithPdf}
    >
      {isBusy ? (
        <span
          style={{
            width: size,
            height: size,
            border: '2px solid rgba(255,255,255,0.45)',
            borderTopColor: '#ffffff',
            borderRadius: '50%',
            display: 'inline-block',
            animation: 'spin 0.7s linear infinite',
          }}
        />
      ) : (
        <WhatsAppIcon size={size} />
      )}
    </button>
  );
}
