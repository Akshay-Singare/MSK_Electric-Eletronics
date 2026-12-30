import { useEffect, useState } from 'react';
import { categoryApi } from '../api/categoryApi';
import { quotationApi } from '../api/quotationApi';
import PaginationBar from '../components/common/PaginationBar';
import WhatsAppReadyBanner from '../components/common/WhatsAppReadyBanner';
import { EmptyState, LoadingSpinner } from '../components/Feedback';
import { SearchIcon } from '../components/Icons';
import QuotationFormModal from '../components/quotations/QuotationFormModal';
import QuotationPreviewModal from '../components/quotations/QuotationPreviewModal';
import QuotationsTable from '../components/quotations/QuotationsTable';

const EMPTY_PAGE = { content: [], page: 0, size: 20, totalElements: 0, totalPages: 0 };

export default function QuotationsPage({ shopSettings, onConvertToBill, notify }) {
  const [pageData, setPageData] = useState(EMPTY_PAGE);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [refreshTick, setRefreshTick] = useState(0);
  const [modalState, setModalState] = useState({ open: false, quotation: null, key: 0 });
  const [previewQuotation, setPreviewQuotation] = useState(null);
  const [saving, setSaving] = useState(false);
  const [pendingShare, setPendingShare] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      quotationApi.getPaged({ query: appliedQuery, page: pageIndex, size: pageSize }),
      categoryApi.getAll(),
    ])
      .then(([qPageData, cList]) => {
        if (!active) return;
        setPageData(qPageData);
        setCategories(cList);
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
  }, [appliedQuery, pageIndex, pageSize, refreshTick, notify]);

  const triggerReload = () => {
    setLoading(true);
    setRefreshTick((t) => t + 1);
  };

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      let saved;
      if (modalState.quotation) {
        saved = await quotationApi.update(modalState.quotation.id, payload);
        notify('Quotation updated!', 'success');
      } else {
        saved = await quotationApi.create(payload);
        notify(`Quotation ${saved.quotationNumber} created!`, 'success');
      }
      setModalState({ open: false, quotation: null, key: 0 });
      triggerReload();
      setPreviewQuotation(saved);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (quotation) => {
    if (!window.confirm(`Delete quotation ${quotation.quotationNumber}?`)) return;
    try {
      await quotationApi.remove(quotation.id);
      notify('Quotation deleted', 'success');
      triggerReload();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Quotations / Estimates (कोटेशन / अंदाजपत्रक)</h1>
          <p className="page-subtitle">
            ग्राहकांसाठी अंदाजे किमतीचे कोटेशन तयार करा, PDF पाठवा आणि मान्य झाल्यावर थेट बिलात रूपांतरित करा. (स्टॉक कमी होत नाही.)
          </p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setModalState((s) => ({ open: true, quotation: null, key: s.key + 1 }))}
          >
            + New Quotation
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
                placeholder="Search quotation number, customer name, or mobile..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-secondary">
              Search
            </button>
          </form>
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
          <LoadingSpinner label="Loading quotations..." />
        ) : pageData.content.length === 0 ? (
          <EmptyState
            title="No quotations yet"
            description="Create an estimate when a customer asks for item prices without buying immediately."
            action={
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setModalState((s) => ({ open: true, quotation: null, key: s.key + 1 }))}
              >
                + Create First Quotation
              </button>
            }
          />
        ) : (
          <>
            <QuotationsTable
              quotations={pageData.content}
              shopSettings={shopSettings}
              onConvertToBill={onConvertToBill}
              onPreview={setPreviewQuotation}
              onEdit={(q) => setModalState((s) => ({ open: true, quotation: q, key: s.key + 1 }))}
              onDelete={handleDelete}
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

      {modalState.open && (
        <QuotationFormModal
          key={modalState.key}
          open
          quotation={modalState.quotation}
          categories={categories}
          saving={saving}
          onClose={() => setModalState({ open: false, quotation: null, key: 0 })}
          onSave={handleSave}
        />
      )}

      <QuotationPreviewModal
        key={previewQuotation?.id || 'qtn-closed'}
        open={Boolean(previewQuotation)}
        quotation={previewQuotation}
        shopSettings={shopSettings}
        onClose={() => setPreviewQuotation(null)}
        onConvertToBill={(q) => {
          setPreviewQuotation(null);
          onConvertToBill(q);
        }}
        notify={notify}
      />
    </div>
  );
}
