import { useEffect, useState } from 'react';
import { customerApi } from '../api/customerApi';
import PaginationBar from '../components/common/PaginationBar';
import CustomerFormModal from '../components/customers/CustomerFormModal';
import CustomerLedgerModal from '../components/customers/CustomerLedgerModal';
import CustomersTable from '../components/customers/CustomersTable';
import DuplicateCustomerModal from '../components/customers/DuplicateCustomerModal';
import { EmptyState, LoadingSpinner } from '../components/Feedback';
import { SearchIcon } from '../components/Icons';

const EMPTY_PAGE = { content: [], page: 0, size: 20, totalElements: 0, totalPages: 0 };

export default function CustomersPage({ onViewBill, shopSettings, notify }) {
  const [pageData, setPageData] = useState(EMPTY_PAGE);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [pendingOnly, setPendingOnly] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [refreshTick, setRefreshTick] = useState(0);
  const [modalState, setModalState] = useState({ open: false, customer: null, key: 0 });
  const [duplicateState, setDuplicateState] = useState(null);
  const [saving, setSaving] = useState(false);

  const [ledgerCustomer, setLedgerCustomer] = useState(null);
  const [ledgerSales, setLedgerSales] = useState([]);
  const [ledgerLoading, setLedgerLoading] = useState(false);

  useEffect(() => {
    let active = true;
    customerApi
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
      const existing = await customerApi.findByMobile(payload.mobile);
      const isSameRecord =
        existing && modalState.customer && existing.id === modalState.customer.id;

      if (existing && !isSameRecord) {
        setDuplicateState({ existing, payload });
        setSaving(false);
        return;
      }

      if (modalState.customer) {
        await customerApi.update(modalState.customer.id, payload);
        notify('Customer updated', 'success');
      } else {
        await customerApi.create(payload);
        notify('Customer added', 'success');
      }
      setModalState({ open: false, customer: null, key: 0 });
      triggerReload();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUseEnteredOnDuplicate = async () => {
    if (!duplicateState) return;
    setSaving(true);
    try {
      await customerApi.update(duplicateState.existing.id, duplicateState.payload);
      notify('Existing customer updated with new details!', 'success');
      setDuplicateState(null);
      setModalState({ open: false, customer: null, key: 0 });
      triggerReload();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const openLedger = async (customer) => {
    setLedgerCustomer(customer);
    setLedgerLoading(true);
    try {
      setLedgerSales(await customerApi.getSales(customer.id));
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLedgerLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Customers &amp; Udhar Ledger (ग्राहक खाते)</h1>
          <p className="page-subtitle">
            सर्व ग्राहकांची माहिती, एकूण खरेदी आणि उधार (बाकी) रक्कम पहा. ग्राहकावर क्लिक करून खरेदी इतिहास पहा.
          </p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setModalState((s) => ({ open: true, customer: null, key: s.key + 1 }))}
          >
            + Add Customer
          </button>
        </div>
      </div>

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
                placeholder="Search customer name, mobile, or address..."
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
              Pending / Udhar Only (फक्त बाकी ग्राहक)
            </label>

            <button type="submit" className="btn btn-secondary">
              Search
            </button>
          </form>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading customers..." />
        ) : pageData.content.length === 0 ? (
          <EmptyState
            title="No customers saved yet"
            description="Customers are added automatically when you create a bill, or add them directly here."
          />
        ) : (
          <>
            <CustomersTable
              customers={pageData.content}
              shopSettings={shopSettings}
              onOpenHistory={openLedger}
              onEdit={(c) => setModalState((s) => ({ open: true, customer: c, key: s.key + 1 }))}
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

      {modalState.open && (
        <CustomerFormModal
          key={modalState.key}
          open
          customer={modalState.customer}
          saving={saving}
          onClose={() => setModalState({ open: false, customer: null, key: 0 })}
          onSave={handleSave}
        />
      )}

      {duplicateState && (
        <DuplicateCustomerModal
          open
          existingCustomer={duplicateState.existing}
          enteredDetails={duplicateState.payload}
          busy={saving}
          onCancel={() => setDuplicateState(null)}
          onUseExisting={() => {
            const existing = duplicateState.existing;
            setDuplicateState(null);
            setModalState((s) => ({ open: true, customer: existing, key: s.key + 1 }));
            notify('Loaded existing customer details', 'info');
          }}
          onUseEntered={handleUseEnteredOnDuplicate}
        />
      )}

      {ledgerCustomer && (
        <CustomerLedgerModal
          customer={ledgerCustomer}
          sales={ledgerSales}
          loading={ledgerLoading}
          shopSettings={shopSettings}
          onClose={() => setLedgerCustomer(null)}
          onViewBill={onViewBill}
          notify={notify}
        />
      )}
    </div>
  );
}
