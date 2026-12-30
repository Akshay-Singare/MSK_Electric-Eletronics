export default function GrowthBadge({ value, emptyLabel = '—', emptyClassName = 'muted-sub' }) {
  if (value === null || value === undefined) {
    return <span className={emptyClassName}>{emptyLabel}</span>;
  }
  const num = Number(value);
  if (num > 0) {
    return <span className="badge badge-success font-mono">▲ +{num.toFixed(1)}%</span>;
  }
  if (num < 0) {
    return <span className="badge badge-danger font-mono">▼ {num.toFixed(1)}%</span>;
  }
  return <span className="badge badge-neutral font-mono">0.0%</span>;
}
