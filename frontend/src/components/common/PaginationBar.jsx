export default function PaginationBar({
  page = 0,
  size = 20,
  totalElements = 0,
  totalPages = 0,
  loading = false,
  onPageChange,
  onSizeChange,
}) {
  if (totalElements === 0) return null;

  const start = page * size + 1;
  const end = Math.min(totalElements, (page + 1) * size);
  const effectivePages = Math.max(1, totalPages);

  return (
    <div className="pagination-bar">
      <div className="muted-sub">
        Showing <strong>{start}–{end}</strong> of <strong>{totalElements}</strong>
      </div>

      <div className="pagination-controls">
        {onSizeChange && (
          <select
            className="form-select pagination-size"
            aria-label="Rows per page"
            value={size}
            disabled={loading}
            onChange={(e) => onSizeChange(Number(e.target.value))}
          >
            <option value={10}>10 / page</option>
            <option value={20}>20 / page</option>
            <option value={50}>50 / page</option>
          </select>
        )}

        <button
          type="button"
          className="btn btn-sm btn-secondary"
          disabled={loading || page <= 0}
          onClick={() => onPageChange(page - 1)}
        >
          ← Prev
        </button>

        <span className="font-mono pagination-indicator">
          Page <strong>{page + 1}</strong> / {effectivePages}
        </span>

        <button
          type="button"
          className="btn btn-sm btn-secondary"
          disabled={loading || page + 1 >= effectivePages}
          onClick={() => onPageChange(page + 1)}
        >
          Next →
        </button>
      </div>
    </div>
  );
}
