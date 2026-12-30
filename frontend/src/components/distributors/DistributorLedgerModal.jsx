import { useState } from 'react';
import { formatCurrency } from '../../utils/formatters';
import { LoadingSpinner } from '../Feedback';
import Modal from '../Modal';
import DistributorPaymentsTable from './DistributorPaymentsTable';
import DistributorStockEntriesTable from './DistributorStockEntriesTable';

export default function DistributorLedgerModal({
  ledger,
  loading,
  onClose,
  onPayDistributor,
}) {
  const [tab, setTab] = useState('stock');
  const distributor = ledger?.distributor;
  const stockEntries = ledger?.stockEntries || [];
  const payments = ledger?.payments || [];

  const hasProfileInfo = Boolean(
    distributor?.phone || distributor?.address || distributor?.gstNumber || distributor?.notes
  );

  return (
    <Modal
      open
      onClose={onClose}
      wide
      title={`Distributor Details — ${distributor?.name || 'Loading...'}`}
      footer={
        <>
          {distributor && (
            <button
              type="button"
              className="btn btn-warning"
              onClick={() => onPayDistributor(distributor)}
            >
              + Pay Distributor
            </button>
          )}
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </>
      }
    >
      {loading || !distributor ? (
        <LoadingSpinner label="Loading distributor history..." />
      ) : (
        <>
          {hasProfileInfo && (
            <div className="ledger-profile-strip">
              {distributor.phone && (
                <span>
                  <strong>मो.:</strong> {distributor.phone}
                </span>
              )}
              {distributor.gstNumber && (
                <span>
                  <strong>GST:</strong> {distributor.gstNumber}
                </span>
              )}
              {distributor.address && (
                <span>
                  <strong>पत्ता:</strong> {distributor.address}
                </span>
              )}
              {distributor.notes && (
                <span>
                  <strong>टीप:</strong> {distributor.notes}
                </span>
              )}
            </div>
          )}

          <div className="ledger-summary-grid">
            <div>
              <div className="muted-sub">Total Stock Got</div>
              <div className="font-mono" style={{ fontWeight: 700 }}>
                {formatCurrency(distributor.totalPurchased)}
              </div>
            </div>
            <div>
              <div className="muted-sub">Total Paid (दिलेले)</div>
              <div className="font-mono" style={{ fontWeight: 700, color: '#047857' }}>
                {formatCurrency(distributor.totalPaid)}
              </div>
            </div>
            <div>
              <div className="muted-sub">Remaining (बाकी)</div>
              <div
                className="font-mono"
                style={{
                  fontWeight: 700,
                  color: Number(distributor.remainingBalance) > 0 ? '#b91c1c' : '#047857',
                }}
              >
                {formatCurrency(distributor.remainingBalance)}
              </div>
            </div>
            <div>
              <div className="muted-sub">Stock Entries</div>
              <div className="font-mono" style={{ fontWeight: 700 }}>
                {distributor.stockEntriesCount}
              </div>
            </div>
          </div>

          <div className="tabs" style={{ marginBottom: 12 }}>
            <button
              type="button"
              className={`tab-btn ${tab === 'stock' ? 'active' : ''}`}
              onClick={() => setTab('stock')}
            >
              Stock Purchased ({stockEntries.length})
            </button>
            <button
              type="button"
              className={`tab-btn ${tab === 'payments' ? 'active' : ''}`}
              onClick={() => setTab('payments')}
            >
              Payments Made ({payments.length})
            </button>
          </div>

          {tab === 'stock' ? (
            <DistributorStockEntriesTable
              stockEntries={stockEntries}
              totalPurchased={distributor.totalPurchased}
            />
          ) : (
            <DistributorPaymentsTable
              payments={payments}
              totalPaid={distributor.totalPaid}
            />
          )}
        </>
      )}
    </Modal>
  );
}
