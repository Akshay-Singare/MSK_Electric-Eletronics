import { EmptyState, LoadingSpinner } from '../Feedback';
import { EditIcon, TrashIcon } from '../Icons';

export default function CategoriesTable({ categories, loading, onAdd, onEdit, onDelete }) {
  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Categories (वस्तूंचे प्रकार)</h2>
        <button type="button" className="btn btn-primary btn-sm" onClick={onAdd}>
          + Add Category
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading categories..." />
      ) : categories.length === 0 ? (
        <EmptyState
          title="No categories added yet"
          description="Create your own shop categories here (only what you add will appear in dropdowns & filters)."
          action={
            <button type="button" className="btn btn-primary btn-sm" onClick={onAdd}>
              + Add First Category
            </button>
          }
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Category Name</th>
                <th>Description</th>
                <th className="text-right">Items Linked</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td style={{ fontWeight: 600 }}>{cat.name}</td>
                  <td className="muted-sub">{cat.description || '—'}</td>
                  <td className="text-right font-mono">{cat.productCount}</td>
                  <td className="text-right">
                    <div className="row-actions">
                      <button
                        type="button"
                        className="btn btn-sm btn-secondary btn-icon"
                        title="Edit category"
                        onClick={() => onEdit(cat)}
                      >
                        <EditIcon />
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost btn-icon"
                        title="Delete category"
                        onClick={() => onDelete(cat)}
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
    </div>
  );
}
