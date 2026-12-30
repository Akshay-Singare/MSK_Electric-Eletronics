import { formatCurrency, formatQty } from '../../utils/formatters';

export default function ReportSummaryCards({ report }) {
  if (!report) return null;

  const isProfitPositive = Number(report.grossProfit) >= 0;
  const isCashPositive = Number(report.netCashFlow) >= 0;
  const stock = report.remainingStock;

  return (
    <div className="kpi-grid">
      <div className="kpi-card success">
        <div className="kpi-label">Total Sales (एकूण विक्री)</div>
        <div className="kpi-value font-mono">{formatCurrency(report.totalSales)}</div>
        <div className="kpi-meta">{report.totalBills} bills in selected range</div>
      </div>

      <div className="kpi-card">
        <div className="kpi-label">Stock Expense (स्टॉक खरेदी खर्च)</div>
        <div className="kpi-value font-mono">{formatCurrency(report.totalStockExpense)}</div>
        <div className="kpi-meta">Cost of sold items: {formatCurrency(report.totalCogs)}</div>
      </div>

      <div className={`kpi-card ${isProfitPositive ? 'success' : 'danger'}`}>
        <div className="kpi-label">Gross Profit (विक्री − खरेदी किंमत)</div>
        <div
          className="kpi-value font-mono"
          style={{ color: isProfitPositive ? '#047857' : '#b91c1c' }}
        >
          {formatCurrency(report.grossProfit)}
        </div>
        <div className="kpi-meta">
          Net Cash: {formatCurrency(report.netCashFlow)}{' '}
          <span style={{ color: isCashPositive ? '#047857' : '#b91c1c' }}>
            ({formatCurrency(report.totalCollected)} − {formatCurrency(report.totalStockExpense)})
          </span>
        </div>
      </div>

      {stock && (
        <div
          className={`kpi-card ${
            stock.outOrNegativeCount > 0 ? 'danger' : stock.lowStockCount > 0 ? 'warning' : ''
          }`}
        >
          <div className="kpi-label">Remaining Stock (उरलेला साठा)</div>
          <div className="kpi-value font-mono">{formatCurrency(stock.valueAtCost)}</div>
          <div className="kpi-meta">
            {formatQty(stock.totalUnitsRemaining)} units • {stock.totalActiveItems} items •
            Potential Profit: <strong>{formatCurrency(stock.potentialProfit)}</strong>
          </div>
        </div>
      )}
    </div>
  );
}
