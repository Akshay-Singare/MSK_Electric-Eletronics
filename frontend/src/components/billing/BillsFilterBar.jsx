import { PAYMENT_MODES } from '../../constants/appConstants';
import FieldError from '../FieldError';
import { SearchIcon } from '../Icons';

function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function BillsFilterBar({
  query,
  paymentMode,
  fromDate,
  toDate,
  pendingOnly,
  dateError,
  hasActiveFilters,
  onQueryChange,
  onPaymentModeChange,
  onFromDateChange,
  onToDateChange,
  onPendingOnlyChange,
  onSubmit,
  onClear,
}) {
  const today = getTodayIso();

  return (
    <div style={{ width: '100%' }}>
      <form onSubmit={onSubmit} noValidate className="filter-toolbar">
        <div className="search-box">
          <SearchIcon />
          <input
            type="text"
            className="form-input"
            placeholder="Search bill number, customer name, or mobile..."
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
          />
        </div>

        <select
          className="form-select filter-select"
          aria-label="Filter by payment method"
          value={paymentMode}
          onChange={(e) => onPaymentModeChange(e.target.value)}
        >
          <option value="">All Payment Modes</option>
          {PAYMENT_MODES.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>

        <div className="filter-date-group">
          <label className="form-label">From</label>
          <input
            type="date"
            className={`form-input ${dateError ? 'input-invalid' : ''}`}
            value={fromDate}
            max={toDate || today}
            onChange={(e) => onFromDateChange(e.target.value)}
          />
          <label className="form-label">To</label>
          <input
            type="date"
            className={`form-input ${dateError ? 'input-invalid' : ''}`}
            value={toDate}
            min={fromDate || undefined}
            max={today}
            onChange={(e) => onToDateChange(e.target.value)}
          />
        </div>

        <label className="filter-check">
          <input
            type="checkbox"
            checked={pendingOnly}
            onChange={(e) => onPendingOnlyChange(e.target.checked)}
          />
          Pending Only (बाकी)
        </label>

        <div className="filter-actions">
          <button type="submit" className="btn btn-primary">
            Filter
          </button>
          {hasActiveFilters && (
            <button type="button" className="btn btn-secondary" onClick={onClear}>
              Clear
            </button>
          )}
        </div>
      </form>

      {dateError && (
        <div style={{ marginTop: 8 }}>
          <FieldError message={dateError} />
        </div>
      )}
    </div>
  );
}
