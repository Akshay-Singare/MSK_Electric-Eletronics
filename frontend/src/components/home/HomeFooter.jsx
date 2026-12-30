import shopLogo from '../../assets/msk-logo.jpg';
import {
  DEVELOPER_NAME,
  DEVELOPER_URL,
  SHOP_MAPS_URL,
} from '../../constants/appConstants';
import { MapPinIcon } from '../Icons';

const CURRENT_YEAR = new Date().getFullYear();

export default function HomeFooter({
  shopNameEn,
  shopNameMr,
  address,
  phones = [],
  hasProducts = false,
}) {
  return (
    <footer className="home-footer">
      <div className="home-footer-wrap">
        <div className="home-footer-top">
          <div className="home-footer-brand">
            <img src={shopLogo} alt={shopNameEn} className="home-footer-logo" />
            <div>
              <div className="home-footer-name">{shopNameEn}</div>
              <div className="home-footer-mr">{shopNameMr}</div>
              {address && (
                <a
                  href={SHOP_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="home-footer-address"
                >
                  <MapPinIcon size={13} />
                  <span>{address}</span>
                </a>
              )}
            </div>
          </div>

          <div className="home-footer-links">
            <a href="#highlights">Why Us</a>
            {hasProducts && <a href="#products">Products</a>}
            <a href="#contact">Contact</a>
            {phones.map((num) => (
              <a key={num} href={`tel:${num}`} className="home-footer-phone">
                {num}
              </a>
            ))}
          </div>
        </div>

        <div className="home-footer-bottom">
          <div>
            © {CURRENT_YEAR} {shopNameEn}. All rights reserved.
          </div>
          <div>
            Developed by{' '}
            <a
              href={DEVELOPER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="developer-credit-link"
            >
              {DEVELOPER_NAME}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
