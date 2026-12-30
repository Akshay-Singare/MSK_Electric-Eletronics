import { useEffect, useState } from 'react';
import { productApi } from '../../api/productApi';
import { formatCurrency, formatQty } from '../../utils/formatters';
import { SearchIcon } from '../Icons';
import { StockStatusBadge } from '../StatusBadge';

/**
 * Live debounced database product search picker.
 * Never fetches all inventory items — queries at most `limit` matching rows on demand.
 */
export default function ProductSearchPicker({
  categories = [],
  placeholder = 'Type item name, brand, or category to search...',
  maxHeight = 220,
  limit = 15,
  showStatusBadge = true,
  showPurchasePrice = false,
  onSelect,
}) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const hasCriteria = query.trim().length > 0 || Boolean(categoryFilter);

  useEffect(() => {
    if (!hasCriteria) {
      return;
    }

    let active = true;
    const timer = window.setTimeout(() => {
      setLoading(true);
      productApi
        .search(query.trim(), categoryFilter, limit)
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
  }, [query, categoryFilter, limit, hasCriteria]);

  return (
    <div>
      <div className="toolbar">
        <div className="search-box">
          <SearchIcon />
          <input
            type="text"
            className="form-input"
            placeholder={placeholder}
            value={query}
            onChange={(e) => {
              const next = e.target.value;
              setQuery(next);
              if (!next.trim() && !categoryFilter) {
                setResults([]);
              }
            }}
          />
        </div>
        {categories.length > 0 && (
          <select
            className="form-select"
            style={{ maxWidth: 190 }}
            value={categoryFilter}
            onChange={(e) => {
              const next = e.target.value;
              setCategoryFilter(next);
              if (!query.trim() && !next) {
                setResults([]);
              }
            }}
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {!hasCriteria ? (
        <div className="muted-sub" style={{ padding: '10px 2px 2px' }}>
          Start typing an item name, brand, or choose a category to search items from database.
        </div>
      ) : (
        <div className="product-picker-list" style={{ maxHeight }}>
          {loading ? (
            <div style={{ padding: 14, textAlign: 'center' }} className="muted-sub">
              Searching database...
            </div>
          ) : results.length === 0 ? (
            <div style={{ padding: 14, textAlign: 'center' }} className="muted-sub">
              No matching items found.
            </div>
          ) : (
            results.map((p) => (
              <button
                type="button"
                key={p.id}
                className="product-picker-row"
                onClick={() => onSelect(p)}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{p.name}</div>
                  <div className="muted-sub">
                    {[p.categoryName, p.brand].filter(Boolean).join(' • ')}
                    {p.categoryName || p.brand ? ' • ' : ''}Stock:{' '}
                    <strong style={{ color: Number(p.stockQty) <= 0 ? '#b91c1c' : undefined }}>
                      {formatQty(p.stockQty)} {p.unit}
                    </strong>
                    {showPurchasePrice && (
                      <>
                        {' '}
                        • Buy (खरेदी): <strong>{formatCurrency(p.purchasePrice)}</strong>
                      </>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {showStatusBadge && (
                    <StockStatusBadge qty={p.stockQty} threshold={p.lowStockThreshold} />
                  )}
                  <span className="font-mono" style={{ fontWeight: 700 }}>
                    {formatCurrency(p.sellingPrice)}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
