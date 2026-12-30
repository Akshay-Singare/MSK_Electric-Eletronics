const PERIOD_OPTIONS = [
  { key: 'DAILY', label: 'Daily (दैनंदिन)' },
  { key: 'WEEKLY', label: 'Weekly (साप्ताहिक)' },
  { key: 'MONTHLY', label: 'Monthly (मासिक)' },
];

export default function ReportFilterBar({
  period,
  loading,
  onPeriodChange,
  onApply,
}) {
  return (
    <div className="card" style={{ marginBottom: 18 }}>
      <div className="card-body">
        <form onSubmit={onApply} noValidate className="toolbar">
          <div className="tabs" style={{ marginBottom: 0 }}>
            {PERIOD_OPTIONS.map((option) => (
              <button
                key={option.key}
                type="button"
                className={`tab-btn ${period === option.key ? 'active' : ''}`}
                onClick={() => onPeriodChange(option.key)}
              >
                {option.label}
              </button>
            ))}
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Loading...' : 'Apply'}
          </button>
        </form>
      </div>
    </div>
  );
}
