import { useEffect, useState } from 'react';
import { dashboardApi } from '../api/dashboardApi';
import WhatsAppPdfButton from '../components/common/WhatsAppPdfButton';
import WhatsAppReadyBanner from '../components/common/WhatsAppReadyBanner';
import { EmptyState, LoadingSpinner } from '../components/Feedback';
import { PlusCircleIcon } from '../components/Icons';
import { PaymentStatusBadge, StockStatusBadge } from '../components/StatusBadge';
import { formatCurrency, formatDateTime, formatQty } from '../utils/formatters';
import { resolveShopInfo } from '../utils/shopUtils';
import { buildBillWhatsAppShare } from '../utils/whatsappDocumentShare';

export default function DashboardPage({ onNavigate, onViewBill, shopSettings, notify }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pendingShare, setPendingShare] = useState(null);

  useEffect(() => {
    let active = true;
    dashboardApi
      .getSummary()
      .then((summary) => {
        if (active) setData(summary);
      })
      .catch((err) => {
        if (active) notify(err.message, 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [notify]);

  if (loading && !data) {
    return <LoadingSpinner label="Loading shop overview..." />;
  }

  const shop = resolveShopInfo(shopSettings);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Shop Dashboard</h1>
          <p className="page-subtitle">
            {shop.shopNameMr} — दैनंदिन विक्री, साठा खर्च व बाकी रक्कम
          </p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-secondary" onClick={() => onNavigate('inventory')}>
            + Add Stock
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('new-bill')}>
            <PlusCircleIcon size={16} />
            New Customer Bill
          </button>
        </div>
      </div>

      {data && (
        <>
          <div className="kpi-grid">
            <div className="kpi-card success">
              <div className="kpi-label">Today&apos;s Sales (आजची विक्री)</div>
              <div className="kpi-value font-mono">{formatCurrency(data.todaySales)}</div>
              <div className="kpi-meta">{data.todayBillCount} bills generated today</div>
            </div>

            <div className="kpi-card">
              <div className="kpi-label">Total Stock Expense (साठा खर्च)</div>
              <div className="kpi-value font-mono">{formatCurrency(data.totalStockExpense)}</div>
              <div className="kpi-meta">Today: {formatCurrency(data.todayStockExpense)}</div>
            </div>

            <div className={`kpi-card ${Number(data.totalPendingAmount) > 0 ? 'warning' : ''}`}>
              <div className="kpi-label">Total Pending / Udhar (एकूण बाकी)</div>
              <div className="kpi-value font-mono">{formatCurrency(data.totalPendingAmount)}</div>
              <div className="kpi-meta">{data.totalCustomers} saved customers</div>
            </div>

            <div
              className={`kpi-card ${
                data.negativeStockCount > 0 ? 'danger' : data.lowStockCount > 0 ? 'warning' : ''
              }`}
            >
              <div className="kpi-label">Low / Negative Stock (कमी साठा)</div>
              <div className="kpi-value font-mono">
                {data.lowStockCount}
                {data.negativeStockCount > 0 ? ` (${data.negativeStockCount} neg)` : ''}
              </div>
              <div className="kpi-meta">
                {data.totalProducts} products • Stock Value {formatCurrency(data.inventoryValueAtCost)}
              </div>
            </div>
          </div>

          <div className="two-col-grid">
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Recent Bills (अलीकडील बिले)</h2>
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => onNavigate('bills')}>
                  View All
                </button>
              </div>
              {pendingShare && (
                <div style={{ padding: '12px 16px 0' }}>
                  <WhatsAppReadyBanner
                    shareState={pendingShare.shareState}
                    title={pendingShare.title}
                    text={pendingShare.text}
                    onDismiss={() => setPendingShare(null)}
                    notify={notify}
                  />
                </div>
              )}
              {data.recentSales.length === 0 ? (
                <EmptyState
                  title="No bills yet"
                  description="Create your first customer bill to update inventory and send a Marathi WhatsApp pavti."
                  action={
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => onNavigate('new-bill')}>
                      Create First Bill
                    </button>
                  }
                />
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Bill</th>
                        <th>Customer</th>
                        <th className="text-right">Total</th>
                        <th>Status</th>
                        <th className="text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recentSales.map((sale) => (
                        <tr key={sale.id}>
                          <td>
                            <div style={{ fontWeight: 600 }}>{sale.billNumber}</div>
                            <div className="muted-sub">{formatDateTime(sale.saleDate)}</div>
                          </td>
                          <td>
                            <div>{sale.customerName}</div>
                            <div className="muted-sub">{sale.customerMobile}</div>
                          </td>
                          <td className="text-right font-mono" style={{ fontWeight: 600 }}>
                            {formatCurrency(sale.totalAmount)}
                            {Number(sale.pendingAmount) > 0 && (
                              <div className="muted-sub" style={{ color: '#b91c1c' }}>
                                Due {formatCurrency(sale.pendingAmount)}
                              </div>
                            )}
                          </td>
                          <td>
                            <PaymentStatusBadge status={sale.paymentStatus} />
                          </td>
                          <td className="text-right">
                            <div className="row-actions">
                              <button
                                type="button"
                                className="btn btn-sm btn-secondary"
                                onClick={() => onViewBill(sale)}
                              >
                                Pavti
                              </button>
                              <WhatsAppPdfButton
                                share={buildBillWhatsAppShare(sale, shopSettings)}
                                notify={notify}
                                onNeedsTap={setPendingShare}
                                buttonTitle="Send PDF + Marathi bill on WhatsApp"
                              />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Low &amp; Negative Stock Alerts (कमी साठा)</h2>
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={() => onNavigate('inventory')}
                >
                  Manage Stock
                </button>
              </div>
              {data.lowStockProducts.length === 0 ? (
                <EmptyState
                  title="All stock looks healthy"
                  description="No items are currently below their low-stock alert threshold."
                />
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th className="text-right">Qty</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.lowStockProducts.map((p) => (
                        <tr key={p.id}>
                          <td>
                            <div style={{ fontWeight: 600 }}>{p.name}</div>
                            {(p.categoryName || p.brand) && (
                              <div className="muted-sub">
                                {[p.categoryName, p.brand].filter(Boolean).join(' • ')}
                              </div>
                            )}
                          </td>
                          <td
                            className="text-right font-mono"
                            style={{ fontWeight: 700, color: Number(p.stockQty) < 0 ? '#b91c1c' : undefined }}
                          >
                            {formatQty(p.stockQty)} {p.unit}
                          </td>
                          <td>
                            <StockStatusBadge qty={p.stockQty} threshold={p.lowStockThreshold} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
