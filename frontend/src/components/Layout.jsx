import { useState } from 'react';
import shopLogo from '../assets/msk-logo.jpg';
import { DEVELOPER_NAME, DEVELOPER_URL } from '../constants/appConstants';
import MobileBottomNav from './MobileBottomNav';
import {
  BarChartIcon,
  BoxIcon,
  DashboardIcon,
  FileTextIcon,
  MenuIcon,
  PlusCircleIcon,
  ReceiptIcon,
  SettingsIcon,
  TruckIcon,
  UsersIcon,
} from './Icons';

const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', mr: 'मुख्य पृष्ठ', Icon: DashboardIcon },
  { key: 'new-bill', label: 'New Bill', mr: 'नवीन बिल पावती', Icon: PlusCircleIcon },
  { key: 'quotations', label: 'Quotations', mr: 'कोटेशन / अंदाजपत्रक', Icon: FileTextIcon },
  { key: 'inventory', label: 'Add Stock & Inventory', mr: 'साठा आणि खर्च', Icon: BoxIcon },
  { key: 'distributors', label: 'Distributors', mr: 'वितरक व बाकी', Icon: TruckIcon },
  { key: 'bills', label: 'Bills / Pavti', mr: 'सर्व बिले', Icon: ReceiptIcon },
  { key: 'customers', label: 'Customers & Udhar', mr: 'ग्राहक आणि बाकी', Icon: UsersIcon },
  { key: 'reports', label: 'Reports & Profit', mr: 'नफा आणि खर्च रिपोर्ट', Icon: BarChartIcon },
  { key: 'settings', label: 'Shop Settings', mr: 'दुकान माहिती', Icon: SettingsIcon },
];

export default function Layout({ activePage, onNavigate, onLogout, shopSettings, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSelect = (key) => {
    onNavigate(key);
    setSidebarOpen(false);
  };

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <button
          type="button"
          className="sidebar-brand sidebar-brand-btn"
          onClick={() => handleSelect('home')}
          title="Go to Home Page"
        >
          <img src={shopLogo} alt="MSK Electric & Electronics" className="brand-logo" />
          <div>
            <div className="brand-title">{shopSettings?.shopName || 'MSK Electric'}</div>
            <div className="brand-subtitle">Inventory &amp; Billing</div>
          </div>
        </button>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ key, label, mr, Icon }) => (
            <button
              key={key}
              type="button"
              className={`nav-item ${activePage === key ? 'active' : ''}`}
              onClick={() => handleSelect(key)}
            >
              <Icon size={18} />
              <span className="nav-item-label">
                <span>{label}</span>
                <span className="nav-item-mr">{mr}</span>
              </span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div>DB: MSKElectromnicsShop</div>
          <div>Online Electric Shop System</div>
          <div style={{ marginTop: 6 }}>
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
          <button
            type="button"
            className="btn btn-sm sidebar-logout-btn"
            onClick={onLogout}
          >
            Logout
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="mobile-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <button
              type="button"
              className="btn btn-secondary btn-icon"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <MenuIcon />
            </button>
            <button
              type="button"
              className="mobile-brand-btn"
              onClick={() => handleSelect('home')}
              title="Go to Home Page"
            >
              <img src={shopLogo} alt="MSK Electric & Electronics" className="mobile-brand-logo" />
              <strong>{shopSettings?.shopName || 'MSK Electric'}</strong>
            </button>
          </div>
          {(activePage === 'dashboard' || activePage === 'new-bill') && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => handleSelect('new-bill')}
            >
              + New Bill
            </button>
          )}
        </header>

        <main className="main-content">{children}</main>
      </div>

      <MobileBottomNav
        activePage={activePage}
        onNavigate={handleSelect}
        onOpenMore={() => setSidebarOpen(true)}
      />
    </div>
  );
}
