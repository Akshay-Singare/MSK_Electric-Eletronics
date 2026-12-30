import { formatCurrency } from '../../utils/formatters';

export default function DistributorsSummaryCards({ distributors }) {
  const totalPurchased = distributors.reduce((sum, d) => sum + Number(d.totalPurchased || 0), 0);
  const totalPaid = distributors.reduce((sum, d) => sum + Number(d.totalPaid || 0), 0);
  const totalRemaining = distributors.reduce((sum, d) => sum + Number(d.remainingBalance || 0), 0);

  return (
    <div className="kpi-grid">
      <div className="kpi-card">
        <div className="kpi-label">Distributors (वितरक)</div>
        <div className="kpi-value font-mono">{distributors.length}</div>
      </div>
      <div className="kpi-card">
        <div className="kpi-label">Total Stock Got (घेतलेला माल)</div>
        <div className="kpi-value font-mono">{formatCurrency(totalPurchased)}</div>
      </div>
      <div className="kpi-card success">
        <div className="kpi-label">Total Paid (दिलेले पैसे)</div>
        <div className="kpi-value font-mono" style={{ color: '#047857' }}>
          {formatCurrency(totalPaid)}
        </div>
      </div>
      <div className={`kpi-card ${totalRemaining > 0 ? 'danger' : 'success'}`}>
        <div className="kpi-label">Remaining Balance (एकूण बाकी)</div>
        <div
          className="kpi-value font-mono"
          style={{ color: totalRemaining > 0 ? '#b91c1c' : '#047857' }}
        >
          {formatCurrency(totalRemaining)}
        </div>
      </div>
    </div>
  );
}
