import { useEffect, useState } from 'react';
import { customerApi } from '../../api/customerApi';
import { formatCurrency } from '../../utils/formatters';
import FieldError from '../FieldError';
import { SearchIcon } from '../Icons';

export default function CustomerSelectCard({
  selectedCustomerId,
  customerName,
  customerMobile,
  customerAddress,
  errors = {},
  onSelectCustomer,
  onClearCustomer,
  onChangeName,
  onChangeMobile,
  onChangeAddress,
}) {
  const [mode, setMode] = useState(selectedCustomerId ? 'existing' : 'new');
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  // Live debounced search directly against the backend MySQL database
  useEffect(() => {
    if (mode !== 'existing' || selectedCustomerId) return;

    let active = true;
    const timer = window.setTimeout(() => {
      setSearching(true);
      customerApi
        .getAll(searchQuery.trim())
        .then((list) => {
          if (active) setResults(list);
        })
        .catch(() => {
          if (active) setResults([]);
        })
        .finally(() => {
          if (active) setSearching(false);
        });
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [mode, searchQuery, selectedCustomerId]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    if (nextMode === 'new') {
      onClearCustomer();
      setSearchQuery('');
    }
  };

  const handlePick = (customer) => {
    onSelectCustomer(customer);
    setSearchQuery('');
  };

  return (
    <div className="card">
      <div className="card-header billing-customer-header">
        <h2 className="card-title">1. Customer Details (ग्राहक माहिती)</h2>
        <div className="tabs billing-customer-tabs" style={{ marginBottom: 0 }}>
          <button
            type="button"
            className={`tab-btn ${mode === 'existing' ? 'active' : ''}`}
            onClick={() => switchMode('existing')}
          >
            Existing (जुना ग्राहक)
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'new' ? 'active' : ''}`}
            onClick={() => switchMode('new')}
          >
            + New (नवीन)
          </button>
        </div>
      </div>

      <div className="card-body">
        {mode === 'existing' && !selectedCustomerId && (
          <div>
            <div className="search-box">
              <SearchIcon />
              <input
                type="text"
                className="form-input"
                placeholder="Search existing customer by name or mobile number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="product-picker-list">
              {searching ? (
                <div style={{ padding: 14, textAlign: 'center' }} className="muted-sub">
                  Searching database...
                </div>
              ) : results.length === 0 ? (
                <div style={{ padding: 14, textAlign: 'center' }} className="muted-sub">
                  No matching existing customer found. Switch to &quot;+ New Customer&quot; to add one.
                </div>
              ) : (
                results.map((c) => (
                  <button
                    type="button"
                    key={c.id}
                    className="product-picker-row"
                    onClick={() => handlePick(c)}
                  >
                    <div>
                      <div style={{ fontWeight: 600 }}>{c.name}</div>
                      <div className="muted-sub">
                        {c.mobile}
                        {c.address ? ` • ${c.address}` : ''}
                      </div>
                    </div>
                    {Number(c.pendingBalance) > 0 ? (
                      <span className="badge badge-danger font-mono">
                        बाकी: {formatCurrency(c.pendingBalance)}
                      </span>
                    ) : (
                      <span className="badge badge-success">Clear</span>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {mode === 'existing' && selectedCustomerId && (
          <div
            className="alert alert-info"
            style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{customerName}</div>
              <div style={{ fontSize: 12 }}>
                मो.: {customerMobile}
                {customerAddress ? ` • ${customerAddress}` : ''}
              </div>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => {
                onClearCustomer();
                setSearchQuery('');
              }}
            >
              Change Customer
            </button>
          </div>
        )}

        {mode === 'new' && (
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Customer Name (ग्राहकाचे नाव) *</label>
              <input
                type="text"
                className={`form-input ${errors.customerName ? 'input-invalid' : ''}`}
                placeholder="e.g. Rajesh Patil"
                value={customerName}
                onChange={(e) => onChangeName(e.target.value)}
              />
              <FieldError message={errors.customerName} />
            </div>

            <div className="form-group">
              <label className="form-label">WhatsApp Mobile (मोबाईल क्र.) *</label>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={12}
                className={`form-input ${errors.customerMobile ? 'input-invalid' : ''}`}
                placeholder="10-digit mobile number"
                value={customerMobile}
                onChange={(e) => onChangeMobile(e.target.value)}
              />
              <FieldError message={errors.customerMobile} />
            </div>

            <div className="form-group full">
              <label className="form-label">Address / Village (पत्ता - optional)</label>
              <input
                type="text"
                className={`form-input ${errors.customerAddress ? 'input-invalid' : ''}`}
                placeholder="e.g. Station Road, Lonand"
                value={customerAddress}
                onChange={(e) => onChangeAddress(e.target.value)}
              />
              <FieldError message={errors.customerAddress} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
