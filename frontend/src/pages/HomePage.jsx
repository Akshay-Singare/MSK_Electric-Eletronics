import { useEffect, useState } from 'react';
import { productApi } from '../api/productApi';
import HomeContactSection from '../components/home/HomeContactSection';
import HomeHero from '../components/home/HomeHero';
import HomeNavbar from '../components/home/HomeNavbar';
import HomeProductsSection from '../components/home/HomeProductsSection';
import { DEVELOPER_NAME, DEVELOPER_URL } from '../constants/appConstants';
import { buildInquiryWhatsAppUrl, resolveShopInfo } from '../utils/shopUtils';

const HIGHLIGHTS = [
  {
    title: 'Quality Electrical Items',
    desc: 'विश्वासार्ह आणि दर्जेदार इलेक्ट्रिक व इलेक्ट्रॉनिक्स वस्तू योग्य दरात उपलब्ध.',
  },
  {
    title: 'Instant Digital Bill Pavti',
    desc: 'प्रत्येक खरेदीची स्पष्ट मराठी PDF बिल पावती थेट WhatsApp वर मिळवा.',
  },
  {
    title: 'Honest Local Service',
    desc: 'लोणंद आणि परिसरातील ग्राहकांसाठी तत्पर सेवा आणि योग्य मार्गदर्शन.',
  },
  {
    title: 'Fast Order Inquiry',
    desc: 'कोणत्याही वस्तूची उपलब्धता आणि दर विचारण्यासाठी थेट कॉल किंवा WhatsApp करा.',
  },
];

export default function HomePage({ shopSettings, isLoggedIn, onOpenLogin }) {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    let active = true;
    productApi
      .getPublic(8)
      .then((list) => {
        if (active && Array.isArray(list)) {
          setProducts(list);
        }
      })
      .catch(() => {
        // Public home page still renders cleanly if backend is offline
      });
    return () => {
      active = false;
    };
  }, []);

  const shop = resolveShopInfo(shopSettings);
  const whatsappUrl = buildInquiryWhatsAppUrl(shop.primaryPhone, shop.shopNameMr);

  return (
    <div className="home-page">
      <HomeNavbar
        shopNameEn={shop.shopNameEn}
        shopNameMr={shop.shopNameMr}
        hasProducts={products.length > 0}
        isLoggedIn={isLoggedIn}
        onOpenLogin={onOpenLogin}
      />

      <HomeHero
        shopNameEn={shop.shopNameEn}
        shopNameMr={shop.shopNameMr}
        address={shop.address}
        phoneText={shop.phoneText}
        primaryPhone={shop.primaryPhone}
        whatsappUrl={whatsappUrl}
      />

      <section id="highlights" className="home-section">
        <div className="home-section-inner">
          <div className="home-section-head">
            <h2 className="home-section-title">Why Visit Us (आमची वैशिष्ट्ये)</h2>
            <p className="home-section-sub">
              आपल्या विश्वासाचे स्थानिक इलेक्ट्रिक आणि इलेक्ट्रॉनिक्स दुकान
            </p>
          </div>
          <div className="home-features-grid">
            {HIGHLIGHTS.map((item) => (
              <div key={item.title} className="home-feature-card">
                <h3 className="home-feature-title">{item.title}</h3>
                <p className="home-feature-desc">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <HomeProductsSection products={products} />

      <HomeContactSection
        address={shop.address}
        phones={shop.phones}
        whatsappUrl={whatsappUrl}
      />

      <footer className="home-footer">
        <div className="home-footer-inner">
          <div>
            <strong style={{ color: '#f8fafc' }}>{shop.shopNameEn}</strong> — {shop.shopNameMr}
          </div>
          <div>{shop.footerMr}</div>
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
      </footer>
    </div>
  );
}
