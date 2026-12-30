import { useEffect, useState } from 'react';
import { distributorApi } from '../../api/distributorApi';
import { formatCurrency } from '../../utils/formatters';
import { CloseIcon, SearchIcon } from '../Icons';

/**
 * Live debounced database distributor search picker.
 * Queries MySQL directly with a small limit instead of loading all distributors into a <select>.
 */
export default function DistributorSearchPicker({
  selectedDistributor = null,
  placeholder = 'Search distributor by name or phone...',
  limit = 15,
  onSelect,
  onClear,
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const hasQuery = query.trim().length > 0;

  useEffect(() => {
    if (selectedDistributor || !hasQuery) {
      return;
    }

    let active = true;
    const timer = window.setTimeout(() => {
      setLoading(true);
      distributorApi
        .search(query.trim(), limit)
        .then((list) => {
          if (active) setResults(list);
        })
        .catch(() => {
          if (active) setResults([]);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [query, limit, selectedDistributor, hasQuery]);

  if (selectedDistributor) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          padding: '10px 12px',
          background: '#eff6ff',
          border: '1px solid #bfdbfe',
          borderRadius: 8,
        }}
      >
        <div>
          <div style={{ fontWeight: 700, color: '#1e3a8a' }}>{selectedDistributor.name}</div>
          {(selectedDistributor.phone || Number(selectedDistributor.remainingBalance) > 0) && (
            <div className="muted-sub">
              {selectedDistributor.phone ? `मो.: ${selectedDistributor.phone}` : ''}
              {selectedDistributor.phone && Number(selectedDistributor.remainingBalance) > 0
                ? ' • '
                : ''}
              {Number(selectedDistributor.remainingBalance) > 0
                ? `बाकी: ${formatCurrency(selectedDistributor.remainingBalance)}`
                : ''}
            </div>
          )}
        </div>
        <button
          type="button"
          className="btn btn-sm btn-secondary"
          onClick={() => {
            setQuery('');
            setResults([]);
            onClear();
          }}
        >
          <CloseIcon size={13} />
          Change
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="search-box">
        <SearchIcon size={15} />
        <input
          type="text"
          className="form-input"
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            const next = e.target.value;
            setQuery(next);
            if (!next.trim()) {
              setResults([]);
            }
          }}
        />
      </div>

      {!hasQuery ? (
        <div className="muted-sub" style={{ padding: '6px 2px 0' }}>
          Start typing distributor name or mobile number to search from database.
        </div>
      ) : (
        <div className="product-picker-list" style={{ maxHeight: 190, marginTop: 6 }}>
          {loading ? (
            <div style={{ padding: 12, textAlign: 'center' }} className="muted-sub">
              Searching database...
            </div>
          ) : results.length === 0 ? (
            <div style={{ padding: 12, textAlign: 'center' }} className="muted-sub">
              No matching distributor found.
            </div>
          ) : (
            results.map((d) => (
              <button
                type="button"
                key={d.id}
                className="product-picker-row"
                onClick={() => {
                  setQuery('');
                  setResults([]);
                  onSelect(d);
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{d.name}</div>
                  <div className="muted-sub">
                    {[d.phone, d.address].filter(Boolean).join(' • ') || 'No contact details'}
                  </div>
                </div>
                {Number(d.remainingBalance) > 0 && (
                  <span className="badge badge-danger font-mono">
                    बाकी: {formatCurrency(d.remainingBalance)}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
