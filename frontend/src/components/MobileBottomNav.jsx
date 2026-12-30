import {
  BoxIcon,
  DashboardIcon,
  MenuIcon,
  PlusCircleIcon,
  ReceiptIcon,
} from './Icons';

const BOTTOM_ITEMS = [
  { key: 'dashboard', label: 'Home', Icon: DashboardIcon },
  { key: 'inventory', label: 'Stock', Icon: BoxIcon },
  { key: 'new-bill', label: '+ Bill', Icon: PlusCircleIcon, primary: true },
  { key: 'bills', label: 'Bills', Icon: ReceiptIcon },
];

export default function MobileBottomNav({ activePage, onNavigate, onOpenMore }) {
  return (
    <nav className="mobile-bottom-nav" aria-label="Quick navigation">
      {BOTTOM_ITEMS.map(({ key, label, Icon, primary }) => {
        const isActive = activePage === key;
        return (
          <button
            key={key}
            type="button"
            className={`bottom-nav-btn ${primary ? 'primary' : ''} ${isActive ? 'active' : ''}`}
            onClick={() => onNavigate(key)}
          >
            <span className="bottom-nav-icon">
              <Icon size={primary ? 22 : 20} />
            </span>
            <span className="bottom-nav-label">{label}</span>
          </button>
        );
      })}

      <button
        type="button"
        className="bottom-nav-btn"
        onClick={onOpenMore}
      >
        <span className="bottom-nav-icon">
          <MenuIcon size={20} />
        </span>
        <span className="bottom-nav-label">More</span>
      </button>
    </nav>
  );
}
