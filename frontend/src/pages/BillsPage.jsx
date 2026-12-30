import { useEffect, useState } from 'react';
import { saleApi } from '../api/saleApi';
import BillsFilterBar from '../components/billing/BillsFilterBar';
import BillsTable from '../components/billing/BillsTable';
import RecordPaymentModal from '../components/billing/RecordPaymentModal';
import PaginationBar from '../components/common/PaginationBar';
import WhatsAppReadyBanner from '../components/common/WhatsAppReadyBanner';
import { EmptyState, LoadingSpinner } from '../components/Feedback';
import { validateDateRange } from '../utils/validators';

const EMPTY_FILTERS = {
  query: '',
  paymentMode: '',
  fromDate: '',
  toDate: '',
  pendingOnly: false,
};

const EMPTY_PAGE = { content: [], page: 0, size: 20, totalElements: 0, totalPages: 0 };

export default function BillsPage({ initialQuery = '', onViewBill, shopSettings, notify }) {
  const [pageData, setPageData] = useState(EMPTY_PAGE);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(initialQuery);
  const [paymentMode, setPaymentMode] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [pendingOnly, setPendingOnly] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [refreshTick, setRefreshTick] = useState(0);
  const [paymentSale, setPaymentSale] = useState(null);
  const [savingPayment, setSavingPayment] = useState(false);
  const [dateError, setDateError] = useState('');
  const [pendingShare, setPendingShare] = useState(null);
  const [appliedFilters, setAppliedFilters] = useState({
    ...EMPTY_FILTERS,
    query: initialQuery.trim(),
  });

  useEffect(() => {
    let active = true;
    saleApi
      .getPaged({ ...appliedFilters, page: pageIndex, size: pageSize })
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
  }, [appliedFilters, pageIndex, pageSize, refreshTick, notify]);

  const handleFromDateChange = (val) => {
    setFromDate(val);
    setDateError(validateDateRange(val, toDate));
  };

  const handleToDateChange = (val) => {
    setToDate(val);
    setDateError(validateDateRange(fromDate, val));
  };

  const handleApplyFilters = (e) => {
    e.preventDefault();
    const err = validateDateRange(fromDate, toDate);
    if (err) {
      setDateError(err);
      notify(err, 'error');
      return;
    }
    setDateError('');
    setLoading(true);
    setPageIndex(0);
    setAppliedFilters({ query: query.trim(), paymentMode, fromDate, toDate, pendingOnly });
  };

  const handleClearFilters = () => {
    setQuery('');
    setPaymentMode('');
    setFromDate('');
    setToDate('');
    setPendingOnly(false);
    setDateError('');
    setLoading(true);
    setPageIndex(0);
    setAppliedFilters({ ...EMPTY_FILTERS });
  };

  const handleRecordPayment = async (payload) => {
    if (!payload.amount || payload.amount <= 0) {
      notify('Enter a valid amount', 'error');
      return;
    }
    setSavingPayment(true);
    try {
      await saleApi.recordPayment(paymentSale.id, payload);
      notify('Payment recorded successfully!', 'success');
      setPaymentSale(null);
      setLoading(true);
      setRefreshTick((t) => t + 1);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSavingPayment(false);
    }
  };

  const hasActiveFilters = Boolean(query || paymentMode || fromDate || toDate || pendingOnly);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Bills / Pavti History (सर्व बिले)</h1>
          <p className="page-subtitle">
            जुनी बिले पहा, तारीख व पेमेंट प्रकारानुसार फिल्टर करा, PDF डाउनलोड करा, किंवा बाकी रक्कम जमा करा.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <BillsFilterBar
            query={query}
            paymentMode={paymentMode}
            fromDate={fromDate}
            toDate={toDate}
            pendingOnly={pendingOnly}
            dateError={dateError}
            hasActiveFilters={hasActiveFilters}
            onQueryChange={setQuery}
            onPaymentModeChange={(mode) => {
              setPaymentMode(mode);
              setLoading(true);
              setPageIndex(0);
              setAppliedFilters((prev) => ({ ...prev, paymentMode: mode }));
            }}
            onFromDateChange={handleFromDateChange}
            onToDateChange={handleToDateChange}
            onPendingOnlyChange={(checked) => {
              setPendingOnly(checked);
              setLoading(true);
              setPageIndex(0);
              setAppliedFilters((prev) => ({ ...prev, pendingOnly: checked }));
            }}
            onSubmit={handleApplyFilters}
            onClear={handleClearFilters}
          />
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

        {loading ? (
          <LoadingSpinner label="Loading bills..." />
        ) : pageData.content.length === 0 ? (
          <EmptyState
            title="No bills found"
            description="Try clearing filters or create a new customer bill."
          />
        ) : (
          <>
            <BillsTable
              sales={pageData.content}
              shopSettings={shopSettings}
              onCollectDue={setPaymentSale}
              onViewBill={onViewBill}
              notify={notify}
              onNeedsTap={setPendingShare}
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

      {paymentSale && (
        <RecordPaymentModal
          key={paymentSale.id}
          sale={paymentSale}
          saving={savingPayment}
          onClose={() => setPaymentSale(null)}
          onSubmit={handleRecordPayment}
        />
      )}
    </div>
  );
}
