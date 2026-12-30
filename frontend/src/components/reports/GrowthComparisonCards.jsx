import { formatCurrency } from '../../utils/formatters';
import GrowthBadge from './GrowthBadge';

const META = {
  DAILY: { key: 'daily', title: 'Daily Growth (आज vs काल)' },
  WEEKLY: { key: 'weekly', title: 'Weekly Growth (हा आठवडा vs मागचा)' },
  MONTHLY: { key: 'monthly', title: 'Monthly Growth (हा महिना vs मागचा)' },
};

export default function GrowthComparisonCards({ growthSummary, period = 'DAILY' }) {
  if (!growthSummary) return null;

  const selected = META[period] || META.DAILY;
  const item = growthSummary[selected.key];
  if (!item) return null;

  return (
    <div className="card" style={{ marginBottom: 18 }}>
      <div className="card-header">
        <h2 className="card-title">{selected.title}</h2>
      </div>
      <div className="card-body growth-grid">
        <div className="growth-metric">
          <div>
            <div className="muted-sub">Sales (विक्री)</div>
            <div className="font-mono" style={{ fontSize: 19, fontWeight: 700 }}>
              {formatCurrency(item.currentSales)}
            </div>
            <div className="muted-sub">Previous: {formatCurrency(item.previousSales)}</div>
          </div>
          <GrowthBadge value={item.salesGrowthPct} emptyLabel="New / —" emptyClassName="badge badge-neutral" />
        </div>

        <div className="growth-metric">
          <div>
            <div className="muted-sub">Profit (नफा)</div>
            <div
              className="font-mono"
              style={{
                fontSize: 19,
                fontWeight: 700,
                color: Number(item.currentProfit) >= 0 ? '#047857' : '#b91c1c',
              }}
            >
              {formatCurrency(item.currentProfit)}
            </div>
            <div className="muted-sub">Previous: {formatCurrency(item.previousProfit)}</div>
          </div>
          <GrowthBadge value={item.profitGrowthPct} emptyLabel="New / —" emptyClassName="badge badge-neutral" />
        </div>
      </div>
    </div>
  );
}
