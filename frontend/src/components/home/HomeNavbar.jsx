import shopLogo from '../../assets/msk-logo.jpg';

export default function HomeNavbar({
  shopNameEn,
  shopNameMr,
  hasProducts,
  isLoggedIn,
  onOpenLogin,
}) {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <header className="home-nav">
      <div className="home-nav-inner">
        <button type="button" className="home-brand-btn" onClick={scrollToTop}>
          <img src={shopLogo} alt={shopNameEn} className="home-brand-logo" />
          <span className="home-brand-text">
            <span className="home-brand-en">{shopNameEn}</span>
            <span className="home-brand-mr">{shopNameMr}</span>
          </span>
        </button>

        <nav className="home-nav-links">
          <a href="#highlights" className="home-nav-link">
            Why Us
          </a>
          {hasProducts && (
            <a href="#products" className="home-nav-link">
              Available Items
            </a>
          )}
          <a href="#contact" className="home-nav-link">
            Contact
          </a>
          <button type="button" className="btn btn-gold btn-sm" onClick={onOpenLogin}>
            {isLoggedIn ? 'Admin Panel' : 'Login'}
          </button>
        </nav>
      </div>
    </header>
  );
}
