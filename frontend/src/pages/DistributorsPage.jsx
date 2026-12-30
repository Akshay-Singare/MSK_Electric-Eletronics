import { useEffect, useState } from 'react';
import { distributorApi } from '../api/distributorApi';
import PaginationBar from '../components/common/PaginationBar';
import DistributorFormModal from '../components/distributors/DistributorFormModal';
import DistributorLedgerModal from '../components/distributors/DistributorLedgerModal';
import DistributorPaymentModal from '../components/distributors/DistributorPaymentModal';
import DistributorsSummaryCards from '../components/distributors/DistributorsSummaryCards';
import DistributorsTable from '../components/distributors/DistributorsTable';
import { EmptyState, LoadingSpinner } from '../components/Feedback';
import { SearchIcon } from '../components/Icons';

const EMPTY_PAGE = { content: [], page: 0, size: 20, totalElements: 0, totalPages: 0 };

export default function DistributorsPage({ notify }) {
  const [pageData, setPageData] = useState(EMPTY_PAGE);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [pendingOnly, setPendingOnly] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [refreshTick, setRefreshTick] = useState(0);

  const [formState, setFormState] = useState({ open: false, distributor: null, key: 0 });
  const [payTarget, setPayTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const [ledgerOpen, setLedgerOpen] = useState(false);
  const [ledger, setLedger] = useState(null);
  const [ledgerLoading, setLedgerLoading] = useState(false);

  useEffect(() => {
    let active = true;
    distributorApi
      .getPaged({ query: appliedQuery, pendingOnly, page: pageIndex, size: pageSize })
      .then((res) => {
        if (active) setPageData(res);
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
  }, [appliedQuery, pendingOnly, pageIndex, pageSize, refreshTick, notify]);

  const triggerReload = () => {
    setLoading(true);
    setRefreshTick((t) => t + 1);
  };

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      if (formState.distributor) {
        await distributorApi.update(formState.distributor.id, payload);
        notify('Distributor updated', 'success');
      } else {
        await distributorApi.create(payload);
        notify('Distributor added successfully', 'success');
      }
      setFormState({ open: false, distributor: null, key: 0 });
      triggerReload();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (distributor) => {
    if (!window.confirm(`Delete distributor "${distributor.name}"?`)) return;
    try {
      await distributorApi.remove(distributor.id);
      notify('Distributor deleted', 'success');
      triggerReload();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const openLedger = async (distributor) => {
    setLedgerOpen(true);
    setLedger(null);
    setLedgerLoading(true);
    try {
      setLedger(await distributorApi.getLedger(distributor.id));
    } catch (err) {
      setLedgerOpen(false);
      notify(err.message, 'error');
    } finally {
      setLedgerLoading(false);
    }
  };

  const handleRecordPayment = async (payload) => {
    setSaving(true);
    try {
      const targetId = payTarget.id;
      await distributorApi.recordPayment(targetId, payload);
      notify(`Payment saved for ${payTarget.name}`, 'success');
      setPayTarget(null);
      triggerReload();
      if (ledgerOpen && ledger?.distributor?.id === targetId) {
        setLedger(await distributorApi.getLedger(targetId));
      }
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Distributors &amp; Supplier Ledger (वितरक खाते)</h1>
          <p className="page-subtitle">
            कोणत्या वितरकाकडून किती माल घेतला, किती पैसे दिले आणि किती बाकी आहे याचा संपूर्ण हिशोब पहा.
          </p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setFormState((s) => ({ open: true, distributor: null, key: s.key + 1 }))}
          >
            + Add Distributor
          </button>
        </div>
      </div>

      <DistributorsSummaryCards distributors={pageData.content} />

      <div className="card">
        <div className="card-header">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setLoading(true);
              setPageIndex(0);
              setAppliedQuery(query.trim());
            }}
            className="toolbar"
            style={{ width: '100%' }}
          >
            <div className="search-box">
              <SearchIcon />
              <input
                type="text"
                className="form-input"
                placeholder="Search distributor name, phone, or address..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <label className="filter-check">
              <input
                type="checkbox"
                checked={pendingOnly}
                onChange={(e) => {
                  setLoading(true);
                  setPageIndex(0);
                  setPendingOnly(e.target.checked);
                }}
              />
              Pending Balance Only (फक्त बाकी वितरक)
            </label>

            <button type="submit" className="btn btn-secondary">
              Search
            </button>
          </form>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading distributors..." />
        ) : pageData.content.length === 0 ? (
          <EmptyState
            title="No distributors added yet"
            description="Add a distributor first, then select them when adding stock in Inventory to track purchases and payments."
          />
        ) : (
          <>
            <DistributorsTable
              distributors={pageData.content}
              onOpenLedger={openLedger}
              onPay={setPayTarget}
              onEdit={(d) => setFormState((s) => ({ open: true, distributor: d, key: s.key + 1 }))}
              onDelete={handleDelete}
            />
            <PaginationBar
              page={pageData.page}
              size={pageData.size}
              totalElements={pageData.totalElements}
              totalPages={pageData.totalPages}
              loading={loading}
              onPageChange={(next) => {
                setLoading(true);
                setPageIndex(next);
              }}
              onSizeChange={(nextSize) => {
                setLoading(true);
                setPageSize(nextSize);
                setPageIndex(0);
              }}
            />
          </>
        )}
      </div>

      {formState.open && (
        <DistributorFormModal
          key={formState.key}
          open
          distributor={formState.distributor}
          saving={saving}
          onClose={() => setFormState({ open: false, distributor: null, key: 0 })}
          onSave={handleSave}
        />
      )}

      {payTarget && (
        <DistributorPaymentModal
          key={payTarget.id}
          distributor={payTarget}
          saving={saving}
          onClose={() => setPayTarget(null)}
          onSubmit={handleRecordPayment}
        />
      )}

      {ledgerOpen && (
        <DistributorLedgerModal
          key={ledger?.distributor?.id || 'loading'}
          ledger={ledger}
          loading={ledgerLoading}
          onClose={() => {
            setLedgerOpen(false);
            setLedger(null);
          }}
          onPayDistributor={(d) => setPayTarget(d)}
        />
      )}
    </div>
  );
}
