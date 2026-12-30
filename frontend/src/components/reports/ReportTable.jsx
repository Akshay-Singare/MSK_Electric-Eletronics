import { formatCurrency } from '../../utils/formatters';
import { EmptyState, LoadingSpinner } from '../Feedback';
import GrowthBadge from './GrowthBadge';

export default function ReportTable({ report, loading }) {
  const title =
    report?.period === 'MONTHLY'
      ? 'Monthly Breakdown & Growth (मासिक तपशील व वाढ)'
      : report?.period === 'WEEKLY'
        ? 'Weekly Breakdown & Growth (साप्ताहिक तपशील व वाढ)'
        : 'Daily Breakdown & Growth (दैनंदिन तपशील व वाढ)';

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">{title}</h2>
        {report && (
          <span className="muted-sub">
            {report.fromDate} to {report.toDate}
          </span>
        )}
      </div>

      {loading ? (
        <LoadingSpinner label="Calculating report & growth..." />
      ) : !report || report.rows.length === 0 ? (
        <EmptyState
          title="No transactions in selected date range"
          description="Try widening the From / To dates to view sales, stock expenses, profit, and growth."
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Period</th>
                <th className="text-right">Bills</th>
                <th className="text-right">Sales (विक्री)</th>
                <th className="text-center">Sales Growth</th>
                <th className="text-right">Collected</th>
                <th className="text-right">Pending</th>
                <th className="text-right">Stock Expense</th>
                <th className="text-right">Profit (नफा)</th>
                <th className="text-center">Profit Growth</th>
              </tr>
            </thead>
            <tbody>
              {report.rows.map((row) => (
                <tr key={row.key}>
                  <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{row.label}</td>
                  <td className="text-right font-mono">{row.billCount}</td>
                  <td className="text-right font-mono" style={{ fontWeight: 600 }}>
                    {formatCurrency(row.sales)}
                  </td>
                  <td className="text-center">
                    <GrowthBadge value={row.salesGrowthPct} />
                  </td>
                  <td className="text-right font-mono" style={{ color: '#047857' }}>
                    {formatCurrency(row.collected)}
                  </td>
                  <td
                    className="text-right font-mono"
                    style={{ color: Number(row.pending) > 0 ? '#b91c1c' : '#64748b' }}
                  >
                    {formatCurrency(row.pending)}
                  </td>
                  <td className="text-right font-mono">{formatCurrency(row.stockExpense)}</td>
                  <td
                    className="text-right font-mono"
                    style={{
                      fontWeight: 700,
                      color: Number(row.grossProfit) >= 0 ? '#047857' : '#b91c1c',
                    }}
                  >
                    {formatCurrency(row.grossProfit)}
                  </td>
                  <td className="text-center">
                    <GrowthBadge value={row.profitGrowthPct} />
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr style={{ background: '#f1f5f9', fontWeight: 800 }}>
                <td style={{ padding: '12px 14px' }}>Total (एकूण)</td>
                <td className="text-right font-mono" style={{ padding: '12px 14px' }}>
                  {report.totalBills}
                </td>
                <td className="text-right font-mono" style={{ padding: '12px 14px' }}>
                  {formatCurrency(report.totalSales)}
                </td>
                <td />
                <td className="text-right font-mono" style={{ padding: '12px 14px', color: '#047857' }}>
                  {formatCurrency(report.totalCollected)}
                </td>
                <td className="text-right font-mono" style={{ padding: '12px 14px', color: '#b91c1c' }}>
                  {formatCurrency(report.totalPending)}
                </td>
                <td className="text-right font-mono" style={{ padding: '12px 14px' }}>
                  {formatCurrency(report.totalStockExpense)}
                </td>
                <td
                  className="text-right font-mono"
                  style={{
                    padding: '12px 14px',
                    color: Number(report.grossProfit) >= 0 ? '#047857' : '#b91c1c',
                  }}
                >
                  {formatCurrency(report.grossProfit)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
