import shopLogo from '../../assets/msk-logo.jpg';
import { SHOP_MAPS_URL } from '../../constants/appConstants';
import { MapPinIcon, WhatsAppIcon } from '../Icons';

export default function HomeHero({
  shopNameEn,
  shopNameMr,
  address,
  phoneText,
  primaryPhone,
  whatsappUrl,
}) {
  return (
    <section className="home-hero">
      <div className="home-hero-inner">
        <div>
          <span className="home-eyebrow">Lonand • Electric &amp; Electronics Shop</span>
          <h1 className="home-hero-title">{shopNameEn}</h1>
          <p className="home-hero-mr">{shopNameMr}</p>
          <p className="home-hero-desc">
            घरगुती आणि व्यावसायिक सर्व इलेक्ट्रिक व इलेक्ट्रॉनिक्स साहित्यासाठी आपले विश्वासू ठिकाण.
            दर्जेदार वस्तू, योग्य दर आणि थेट डिजिटल मराठी बिल पावती.
          </p>
          <div className="home-hero-actions">
            {primaryPhone && (
              <a href={`tel:${primaryPhone}`} className="btn btn-gold btn-lg">
                Call Now ({primaryPhone})
              </a>
            )}
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-lg"
              >
                <WhatsAppIcon size={18} />
                WhatsApp Inquiry
              </a>
            )}
          </div>
        </div>

        <div className="home-hero-logo-card">
          <img src={shopLogo} alt={shopNameEn} className="home-hero-logo" />
          <div className="home-hero-address">
            <a
              href={SHOP_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="home-map-link"
              title="Open shop location in Google Maps"
            >
              <MapPinIcon size={15} />
              <span>{address}</span>
            </a>
            <div style={{ color: '#f5c542', fontWeight: 700, marginTop: 6 }}>{phoneText}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
