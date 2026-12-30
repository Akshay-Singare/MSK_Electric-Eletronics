import { SHOP_MAPS_URL } from '../../constants/appConstants';
import { MapPinIcon, WhatsAppIcon } from '../Icons';

export default function HomeContactSection({ address, phones, whatsappUrl }) {
  return (
    <section id="contact" className="home-section">
      <div className="home-section-inner">
        <div className="home-contact-card">
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 800 }}>Visit Our Shop (पत्ता व संपर्क)</h2>
            <p className="home-contact-line">
              <a
                href={SHOP_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="home-map-link"
                title="Open shop location in Google Maps"
              >
                <MapPinIcon size={16} />
                <span>{address}</span>
              </a>
            </p>
            <div className="home-phone-links">
              <a
                href={SHOP_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="home-phone-pill"
              >
                <MapPinIcon size={15} />
                Open in Google Maps
              </a>
              {phones.map((num) => (
                <a key={num} href={`tel:${num}`} className="home-phone-pill">
                  Call: {num}
                </a>
              ))}
            </div>
          </div>
          {whatsappUrl && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-lg"
                style={{ width: '100%' }}
              >
                <WhatsAppIcon size={18} />
                Message on WhatsApp
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
