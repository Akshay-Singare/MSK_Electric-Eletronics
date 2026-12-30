import { useState } from 'react';
import { UNITS } from '../../constants/appConstants';
import { formatCurrency } from '../../utils/formatters';
import { validateDistributorPurchasePayment, validateProductForm } from '../../utils/validators';
import FieldError from '../FieldError';
import Modal from '../Modal';
import DistributorPurchaseFields from './DistributorPurchaseFields';

const EMPTY_PRODUCT = {
  name: '',
  categoryId: '',
  brand: '',
  unit: 'pcs',
  stockQty: '0',
  lowStockThreshold: '5',
  purchasePrice: '',
  sellingPrice: '',
  notes: '',
  distributorId: '',
  paidAmount: '',
  paymentMode: 'CASH',
};

function buildInitialForm(product) {
  if (!product) return EMPTY_PRODUCT;
  return {
    name: product.name || '',
    categoryId: product.categoryId ? String(product.categoryId) : '',
    brand: product.brand || '',
    unit: product.unit || 'pcs',
    stockQty: String(product.stockQty ?? 0),
    lowStockThreshold: String(product.lowStockThreshold ?? 5),
    purchasePrice: String(product.purchasePrice ?? ''),
    sellingPrice: String(product.sellingPrice ?? ''),
    notes: product.notes || '',
    distributorId: product.distributorId ? String(product.distributorId) : '',
    paidAmount: '',
    paymentMode: 'CASH',
  };
}

export default function ProductFormModal({
  open,
  product,
  categories,
  saving,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(() => buildInitialForm(product));
  const [selectedDistributor, setSelectedDistributor] = useState(() =>
    product?.distributorId
      ? { id: product.distributorId, name: product.distributorName || 'Linked Distributor' }
      : null
  );
  const [errors, setErrors] = useState({});

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateProductForm(form, Boolean(product));
    if (!product) {
      const openingTotal = Number(form.stockQty || 0) * Number(form.purchasePrice || 0);
      const paidErr = validateDistributorPurchasePayment(form, openingTotal);
      if (paidErr) validationErrors.paidAmount = paidErr;
    }
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSave({
      name: form.name.trim(),
      categoryId: form.categoryId ? Number(form.categoryId) : null,
      brand: form.brand.trim(),
      unit: form.unit,
      stockQty: Number(form.stockQty),
      lowStockThreshold: Number(form.lowStockThreshold),
      purchasePrice: Number(form.purchasePrice),
      sellingPrice: Number(form.sellingPrice),
      notes: form.notes.trim(),
      distributorId: form.distributorId ? Number(form.distributorId) : null,
      paidAmount:
        !product && form.distributorId && form.paidAmount !== '' ? Number(form.paidAmount) : null,
      paymentMode: !product && form.distributorId ? form.paymentMode : null,
    });
  };

  const belowCostWarning =
    form.purchasePrice !== '' &&
    form.sellingPrice !== '' &&
    Number(form.sellingPrice) > 0 &&
    Number(form.sellingPrice) < Number(form.purchasePrice);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={product ? 'Edit Inventory Item' : 'Add New Electric Shop Item'}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="product-form" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : product ? 'Update Item' : 'Save Item'}
          </button>
        </>
      }
    >
      <form id="product-form" onSubmit={handleSubmit} noValidate className="form-grid">
        <div className="form-group full">
          <label className="form-label">Item Name (वस्तूचे नाव) *</label>
          <input
            type="text"
            className={`form-input ${errors.name ? 'input-invalid' : ''}`}
            placeholder="e.g. Polycab 1.5mm Red Wire"
            value={form.name}
            onChange={(e) => updateField('name', e.target.value)}
          />
          <FieldError message={errors.name} />
        </div>

        <div className="form-group">
          <label className="form-label">Category (प्रकार)</label>
          <select
            className="form-select"
            value={form.categoryId}
            onChange={(e) => updateField('categoryId', e.target.value)}
          >
            <option value="">— No Category —</option>
            {(categories || []).map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          {(!categories || categories.length === 0) && (
            <span className="form-hint">Add categories in the Categories tab if needed.</span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">Brand / Company (optional)</label>
          <input
            type="text"
            className={`form-input ${errors.brand ? 'input-invalid' : ''}`}
            placeholder="e.g. Anchor, Havells, Polycab"
            value={form.brand}
            onChange={(e) => updateField('brand', e.target.value)}
          />
          <FieldError message={errors.brand} />
        </div>

        <div className="form-group">
          <label className="form-label">Unit</label>
          <select
            className="form-select"
            value={form.unit}
            onChange={(e) => updateField('unit', e.target.value)}
          >
            {UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Low Stock Alert At *</label>
          <input
            type="number"
            step="0.001"
            className={`form-input ${errors.lowStockThreshold ? 'input-invalid' : ''}`}
            value={form.lowStockThreshold}
            onChange={(e) => updateField('lowStockThreshold', e.target.value)}
          />
          <FieldError message={errors.lowStockThreshold} />
        </div>

        <div className="form-group">
          <label className="form-label">Purchase Price (खरेदी किंमत ₹) *</label>
          <input
            type="number"
            step="0.01"
            placeholder="0.00"
            className={`form-input ${errors.purchasePrice ? 'input-invalid' : ''}`}
            value={form.purchasePrice}
            onChange={(e) => updateField('purchasePrice', e.target.value)}
          />
          <FieldError message={errors.purchasePrice} />
        </div>

        <div className="form-group">
          <label className="form-label">Selling Price (विक्री किंमत ₹) *</label>
          <input
            type="number"
            step="0.01"
            placeholder="0.00"
            className={`form-input ${errors.sellingPrice ? 'input-invalid' : ''}`}
            value={form.sellingPrice}
            onChange={(e) => updateField('sellingPrice', e.target.value)}
          />
          <FieldError message={errors.sellingPrice} />
          {!errors.sellingPrice && belowCostWarning && (
            <span className="field-warning">
              ⚠️ Selling price is lower than purchase price.
            </span>
          )}
        </div>

        <div className="form-group full">
          <label className="form-label">
            {product ? 'Current Stock Qty (negative allowed)' : 'Opening Stock Quantity'}
          </label>
          <input
            type="number"
            step="0.001"
            className={`form-input ${errors.stockQty ? 'input-invalid' : ''}`}
            value={form.stockQty}
            onChange={(e) => updateField('stockQty', e.target.value)}
          />
          <FieldError message={errors.stockQty} />
          {!errors.stockQty && !product && Number(form.stockQty) > 0 && Number(form.purchasePrice) > 0 && (
            <span className="form-hint">
              Opening stock expense recorded:{' '}
              <strong>
                {formatCurrency(Number(form.stockQty) * Number(form.purchasePrice))}
              </strong>
            </span>
          )}
        </div>

        <div className="form-group full">
          <label className="form-label">Notes (optional)</label>
          <textarea
            className={`form-textarea ${errors.notes ? 'input-invalid' : ''}`}
            placeholder="Any size, watt, or supplier notes..."
            value={form.notes}
            onChange={(e) => updateField('notes', e.target.value)}
          />
          <FieldError message={errors.notes} />
        </div>

        <DistributorPurchaseFields
          selectedDistributor={selectedDistributor}
          paidAmount={form.paidAmount}
          paymentMode={form.paymentMode}
          purchaseTotal={Number(form.stockQty || 0) * Number(form.purchasePrice || 0)}
          paidAmountError={errors.paidAmount}
          showPaymentFields={!product}
          onSelectDistributor={(d) => {
            setSelectedDistributor(d);
            updateField('distributorId', String(d.id));
          }}
          onClearDistributor={() => {
            setSelectedDistributor(null);
            updateField('distributorId', '');
            updateField('paidAmount', '');
          }}
          onChange={updateField}
        />
      </form>
    </Modal>
  );
}
