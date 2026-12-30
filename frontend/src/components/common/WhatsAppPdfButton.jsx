import { WhatsAppIcon } from '../Icons';

/**
 * Reusable direct WhatsApp link button that opens the customer's exact chat
 * with the Marathi message and clickable public PDF view/download link.
 * Works identically on Desktop, Android, and iPhone with no popup blocking.
 */
export default function WhatsAppPdfButton({
  share,
  className = 'btn btn-sm btn-whatsapp btn-icon',
  buttonTitle = 'Send PDF link + message on WhatsApp',
  size = 14,
}) {
  return (
    <a
      href={share.whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      title={buttonTitle}
      aria-label={buttonTitle}
    >
      <WhatsAppIcon size={size} />
    </a>
  );
}
