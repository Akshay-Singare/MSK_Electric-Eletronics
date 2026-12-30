import { formatCurrency, formatQty } from '../../utils/formatters';
import ProductSearchPicker from '../common/ProductSearchPicker';
import FieldError from '../FieldError';
import { TrashIcon } from '../Icons';

export default function CartItemsCard({
  categories,
  cart,
  cartError,
  itemErrors = {},
  onAddProduct,
  onUpdateItem,
  onRemoveItem,
}) {
  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">2. Select Items (वस्तू निवडा)</h2>
        <span className="muted-sub">{cart.length} items added</span>
      </div>
      <div className="card-body">
        <ProductSearchPicker
          categories={categories}
          placeholder="Search item by name, brand, or category..."
          maxHeight={220}
          showStatusBadge
          onSelect={onAddProduct}
        />

        <FieldError message={cartError} />

        {cart.length > 0 && (
          <>
            {/* Desktop table view */}
            <div className="table-wrap cart-desktop-table" style={{ marginTop: 16 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th style={{ width: 115 }}>Qty</th>
                    <th style={{ width: 120 }}>Rate (₹)</th>
                    <th className="text-right">Total</th>
                    <th style={{ width: 44 }} />
                  </tr>
                </thead>
                <tbody>
                  {cart.map((item) => {
                    const qtyNum = Number(item.quantity || 0);
                    const remaining = item.availableQty - qtyNum;
                    const isShort = remaining < 0;
                    const rowErr = itemErrors[item.productId] || {};
                    return (
                      <tr key={item.productId}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{item.name}</div>
                          <div className="muted-sub">
                            Available: {formatQty(item.availableQty)} {item.unit}
                          </div>
                          {isShort && (
                            <div style={{ fontSize: 11, color: '#b91c1c', fontWeight: 600 }}>
                              ⚠️ स्टॉक कमी आहे ({formatQty(remaining)} {item.unit}) — सेव्ह करताना निवड विचारली जाईल
                            </div>
                          )}
                        </td>
                        <td>
                          <input
                            type="number"
                            inputMode="decimal"
                            step="0.001"
                            className={`form-input ${rowErr.quantity ? 'input-invalid' : ''}`}
                            value={item.quantity}
                            onChange={(e) => onUpdateItem(item.productId, 'quantity', e.target.value)}
                          />
                          <FieldError message={rowErr.quantity} />
                        </td>
                        <td>
                          <input
                            type="number"
                            inputMode="decimal"
                            step="0.01"
                            className={`form-input ${rowErr.unitPrice ? 'input-invalid' : ''}`}
                            value={item.unitPrice}
                            onChange={(e) => onUpdateItem(item.productId, 'unitPrice', e.target.value)}
                          />
                          <FieldError message={rowErr.unitPrice} />
                        </td>
                        <td className="text-right font-mono" style={{ fontWeight: 700 }}>
                          {formatCurrency(qtyNum * Number(item.unitPrice || 0))}
                        </td>
                        <td className="text-right">
                          <button
                            type="button"
                            className="btn btn-ghost btn-icon"
                            onClick={() => onRemoveItem(item.productId)}
                            title="Remove item"
                          >
                            <TrashIcon />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Phone-friendly stacked card view */}
            <div className="cart-mobile-list">
              {cart.map((item) => {
                const qtyNum = Number(item.quantity || 0);
                const remaining = item.availableQty - qtyNum;
                const isShort = remaining < 0;
                const rowErr = itemErrors[item.productId] || {};
                const lineTotal = qtyNum * Number(item.unitPrice || 0);
                return (
                  <div key={item.productId} className="cart-mobile-item">
                    <div className="cart-mobile-head">
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{item.name}</div>
                        <div className="muted-sub">
                          Available: {formatQty(item.availableQty)} {item.unit}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        onClick={() => onRemoveItem(item.productId)}
                        aria-label={`Remove ${item.name}`}
                      >
                        <TrashIcon size={17} />
                      </button>
                    </div>

                    {isShort && (
                      <div style={{ fontSize: 11.5, color: '#b91c1c', fontWeight: 600 }}>
                        ⚠️ स्टॉक कमी आहे ({formatQty(remaining)} {item.unit}) — सेव्ह करताना निवड विचारली जाईल
                      </div>
                    )}

                    <div className="cart-mobile-inputs">
                      <div className="form-group">
                        <label className="form-label">Qty ({item.unit})</label>
                        <input
                          type="number"
                          inputMode="decimal"
                          step="0.001"
                          className={`form-input ${rowErr.quantity ? 'input-invalid' : ''}`}
                          value={item.quantity}
                          onChange={(e) => onUpdateItem(item.productId, 'quantity', e.target.value)}
                        />
                        <FieldError message={rowErr.quantity} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Rate (₹)</label>
                        <input
                          type="number"
                          inputMode="decimal"
                          step="0.01"
                          className={`form-input ${rowErr.unitPrice ? 'input-invalid' : ''}`}
                          value={item.unitPrice}
                          onChange={(e) => onUpdateItem(item.productId, 'unitPrice', e.target.value)}
                        />
                        <FieldError message={rowErr.unitPrice} />
                      </div>
                    </div>

                    <div className="cart-mobile-total">
                      <span className="muted-sub">Line Total</span>
                      <strong className="font-mono" style={{ fontSize: 15 }}>
                        {formatCurrency(lineTotal)}
                      </strong>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
