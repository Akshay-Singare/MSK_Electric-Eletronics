import { PAYMENT_MODES } from '../../constants/appConstants';
import { SearchIcon } from '../Icons';

export default function BillsFilterBar({
  query,
  paymentMode,
  fromDate,
  toDate,
  pendingOnly,
  hasActiveFilters,
  onQueryChange,
  onPaymentModeChange,
  onFromDateChange,
  onToDateChange,
  onPendingOnlyChange,
  onSubmit,
  onClear,
}) {
  return (
    <form onSubmit={onSubmit} className="filter-toolbar">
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
          className="form-input"
          value={fromDate}
          onChange={(e) => onFromDateChange(e.target.value)}
        />
        <label className="form-label">To</label>
        <input
          type="date"
          className="form-input"
          value={toDate}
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
  );
}
