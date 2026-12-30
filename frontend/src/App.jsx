import { useEffect, useState } from 'react';
import { authApi } from './api/authApi';
import { clearAuthToken, getAuthToken, setUnauthorizedHandler } from './api/httpClient';
import { settingsApi } from './api/settingsApi';
import BillReceiptModal from './components/BillReceiptModal';
import Layout from './components/Layout';
import ToastContainer from './components/Toast';
import { DEFAULT_SHOP_SETTINGS } from './constants/appConstants';
import { useToast } from './hooks/useToast';
import BillsPage from './pages/BillsPage';
import CustomersPage from './pages/CustomersPage';
import DashboardPage from './pages/DashboardPage';
import DistributorsPage from './pages/DistributorsPage';
import HomePage from './pages/HomePage';
import InventoryPage from './pages/InventoryPage';
import LoginPage from './pages/LoginPage';
import NewBillPage from './pages/NewBillPage';
import PublicReceiptPage from './pages/PublicReceiptPage';
import QuotationsPage from './pages/QuotationsPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [shopSettings, setShopSettings] = useState(DEFAULT_SHOP_SETTINGS);
  const [settingsVersion, setSettingsVersion] = useState(0);
  const [activeBill, setActiveBill] = useState(null);
  const [pendingQuotation, setPendingQuotation] = useState(null);
  const [billsInitialQuery, setBillsInitialQuery] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const { toasts, notify } = useToast();

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setIsLoggedIn(false);
      setActivePage('login');
      notify('Session expired. Please login again.', 'warning');
    });

    let active = true;
    settingsApi
      .get()
      .then((data) => {
        if (active && data) {
          setShopSettings(data);
          setSettingsVersion((v) => v + 1);
        }
      })
      .catch(() => {
        // Keep default shop settings until backend is running
      });

    if (getAuthToken()) {
      authApi
        .me()
        .then(() => {
          if (active) setIsLoggedIn(true);
        })
        .catch(() => {
          clearAuthToken();
          if (active) setIsLoggedIn(false);
        });
    }

    return () => {
      active = false;
      setUnauthorizedHandler(null);
    };
  }, [notify]);

  const handleSettingsSaved = (updated) => {
    setShopSettings(updated);
    setSettingsVersion((v) => v + 1);
  };

  const handleOpenLogin = () => {
    setActivePage(isLoggedIn ? 'dashboard' : 'login');
  };

  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
    setActivePage('dashboard');
    notify('Welcome back! Logged in successfully.', 'success');
  };

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Clear local session even if backend already restarted
    }
    clearAuthToken();
    setIsLoggedIn(false);
    setActiveBill(null);
    setBillsInitialQuery('');
    setActivePage('home');
    notify('Logged out successfully.', 'info');
  };

  const urlParams = new URLSearchParams(window.location.search);
  const publicPavtiToken = urlParams.get('pavti');
  const publicQuotationToken = urlParams.get('qtn');

  if (publicPavtiToken) {
    return (
      <PublicReceiptPage
        type="bill"
        token={publicPavtiToken}
        shopSettings={shopSettings}
      />
    );
  }

  if (publicQuotationToken) {
    return (
      <PublicReceiptPage
        type="quotation"
        token={publicQuotationToken}
        shopSettings={shopSettings}
      />
    );
  }

  if (activePage === 'home') {
    return (
      <>
        <HomePage
          shopSettings={shopSettings}
          isLoggedIn={isLoggedIn}
          onOpenLogin={handleOpenLogin}
        />
        <ToastContainer toasts={toasts} />
      </>
    );
  }

  if (activePage === 'login' || !isLoggedIn) {
    return (
      <>
        <LoginPage
          shopSettings={shopSettings}
          onLoginSuccess={handleLoginSuccess}
          onBackHome={() => setActivePage('home')}
        />
        <ToastContainer toasts={toasts} />
      </>
    );
  }

  const handleNavigate = (page) => {
    if (page !== 'new-bill') {
      setPendingQuotation(null);
    }
    if (page !== 'bills') {
      setBillsInitialQuery('');
    }
    setActivePage(page);
  };

  const handleOpenBills = (searchQuery = '') => {
    setBillsInitialQuery(searchQuery);
    setActivePage('bills');
  };

  return (
    <>
      <Layout
        activePage={activePage}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        shopSettings={shopSettings}
      >
        {activePage === 'dashboard' && (
          <DashboardPage
            onNavigate={setActivePage}
            onViewBill={setActiveBill}
            shopSettings={shopSettings}
            notify={notify}
          />
        )}
        {activePage === 'new-bill' && (
          <NewBillPage
            key={pendingQuotation ? `qtn-${pendingQuotation.id}` : 'new-bill'}
            initialQuotation={pendingQuotation}
            onBillCreated={(sale) => {
              setPendingQuotation(null);
              setActiveBill(sale);
            }}
            notify={notify}
          />
        )}
        {activePage === 'quotations' && (
          <QuotationsPage
            shopSettings={shopSettings}
            onConvertToBill={(q) => {
              setPendingQuotation(q);
              setActivePage('new-bill');
              notify(`Loaded ${q.quotationNumber} into New Bill`, 'info');
            }}
            notify={notify}
          />
        )}
        {activePage === 'inventory' && <InventoryPage notify={notify} />}
        {activePage === 'distributors' && <DistributorsPage notify={notify} />}
        {activePage === 'bills' && (
          <BillsPage
            key={billsInitialQuery || 'bills'}
            initialQuery={billsInitialQuery}
            onViewBill={setActiveBill}
            shopSettings={shopSettings}
            notify={notify}
          />
        )}
        {activePage === 'customers' && (
          <CustomersPage
            onViewBill={setActiveBill}
            shopSettings={shopSettings}
            notify={notify}
          />
        )}
        {activePage === 'reports' && (
          <ReportsPage onOpenBills={handleOpenBills} notify={notify} />
        )}
        {activePage === 'settings' && (
          <SettingsPage
            key={settingsVersion}
            shopSettings={shopSettings}
            onSettingsSaved={handleSettingsSaved}
            notify={notify}
          />
        )}
      </Layout>

      <BillReceiptModal
        key={activeBill?.id || 'receipt-closed'}
        open={Boolean(activeBill)}
        sale={activeBill}
        shopSettings={shopSettings}
        onClose={() => setActiveBill(null)}
        notify={notify}
      />

      <ToastContainer toasts={toasts} />
    </>
  );
}
