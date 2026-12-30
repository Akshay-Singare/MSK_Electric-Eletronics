import { EmptyState, LoadingSpinner } from '../Feedback';
import { EditIcon, SearchIcon, TrashIcon } from '../Icons';
import { StockStatusBadge } from '../StatusBadge';
import { formatCurrency, formatQty } from '../../utils/formatters';

export default function ProductsTable({
  products,
  categories,
  loading,
  query,
  categoryFilter,
  stockFilter,
  onQueryChange,
  onCategoryFilterChange,
  onStockFilterChange,
  onSearchSubmit,
  onRestock,
  onEdit,
  onDelete,
  footer = null,
}) {
  return (
    <div className="card">
      <div className="card-header">
        <form onSubmit={onSearchSubmit} className="toolbar" style={{ width: '100%' }}>
          <div className="search-box">
            <SearchIcon />
            <input
              type="text"
              className="form-input"
              placeholder="Search item name, brand, or category..."
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
            />
          </div>
          {categories.length > 0 && (
            <select
              className="form-select"
              style={{ maxWidth: 190 }}
              value={categoryFilter}
              onChange={(e) => onCategoryFilterChange(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          )}
          <select
            className="form-select"
            style={{ maxWidth: 195 }}
            value={stockFilter}
            onChange={(e) => onStockFilterChange(e.target.value)}
          >
            <option value="">All Stock Status</option>
            <option value="IN_STOCK">In Stock</option>
            <option value="LOW">Low Stock (कमी)</option>
            <option value="OUT">Out / Negative (0 / ऋण)</option>
          </select>
          <button type="submit" className="btn btn-secondary">
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading inventory..." />
      ) : products.length === 0 ? (
        <EmptyState
          title="No products found"
          description="Add your electric shop items to start tracking stock."
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Item Name</th>
                <th>Category</th>
                <th className="text-right">Available Stock</th>
                <th className="text-right">Purchase Price</th>
                <th className="text-right">Selling Price</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{p.name}</div>
                    {p.brand && <div className="muted-sub">{p.brand}</div>}
                  </td>
                  <td>{p.categoryName || '—'}</td>
                  <td
                    className="text-right font-mono"
                    style={{ fontWeight: 700, color: Number(p.stockQty) < 0 ? '#b91c1c' : undefined }}
                  >
                    {formatQty(p.stockQty)} {p.unit}
                  </td>
                  <td className="text-right font-mono">{formatCurrency(p.purchasePrice)}</td>
                  <td className="text-right font-mono" style={{ fontWeight: 600 }}>
                    {formatCurrency(p.sellingPrice)}
                  </td>
                  <td>
                    <StockStatusBadge qty={p.stockQty} threshold={p.lowStockThreshold} />
                  </td>
                  <td className="text-right">
                    <div className="row-actions">
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => onRestock(p)}
                      >
                        + Add Stock
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-secondary btn-icon"
                        title="Edit item"
                        onClick={() => onEdit(p)}
                      >
                        <EditIcon />
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost btn-icon"
                        title="Delete item"
                        onClick={() => onDelete(p)}
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!loading && footer}
    </div>
  );
}
