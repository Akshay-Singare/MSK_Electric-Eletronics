import { useMemo, useState } from 'react';
import { UNITS } from '../../constants/appConstants';
import { formatCurrency } from '../../utils/formatters';
import { validateQuotationForm } from '../../utils/validators';
import ProductSearchPicker from '../common/ProductSearchPicker';
import FieldError from '../FieldError';
import { TrashIcon } from '../Icons';
import Modal from '../Modal';

function buildInitial(quotation) {
  if (!quotation) {
    return {
      customerName: '',
      customerMobile: '',
      customerAddress: '',
      notes: '',
      items: [],
    };
  }
  return {
    customerName: quotation.customerName || '',
    customerMobile: quotation.customerMobile || '',
    customerAddress: quotation.customerAddress || '',
    notes: quotation.notes || '',
    items: (quotation.items || []).map((item) => ({
      productId: item.productId || null,
      itemName: item.itemName || '',
      unit: item.unit || 'pcs',
      quantity: String(item.quantity ?? 1),
      unitPrice: String(item.unitPrice ?? ''),
      purchasePrice: item.purchasePrice ?? null,
    })),
  };
}

export default function QuotationFormModal({
  open,
  quotation,
  categories,
  saving,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(() => buildInitial(quotation));
  const [errors, setErrors] = useState({});

  const totalAmount = useMemo(
    () =>
      form.items.reduce(
        (sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0),
        0
      ),
    [form.items]
  );

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const addInventoryItem = (p) => {
    setForm((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          productId: p.id,
          itemName: p.name,
          unit: p.unit,
          quantity: '1',
          unitPrice: String(p.sellingPrice ?? ''),
          purchasePrice: p.purchasePrice ?? null,
        },
      ],
    }));
    if (errors.items) setErrors((prev) => ({ ...prev, items: '' }));
  };

  const addCustomItem = () => {
    setForm((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        { productId: null, itemName: '', unit: 'pcs', quantity: '1', unitPrice: '', purchasePrice: null },
      ],
    }));
    if (errors.items) setErrors((prev) => ({ ...prev, items: '' }));
  };

  const updateItem = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    }));
    if (errors.itemErrors?.[index]?.[field]) {
      setErrors((prev) => ({
        ...prev,
        itemErrors: {
          ...prev.itemErrors,
          [index]: { ...prev.itemErrors[index], [field]: '' },
        },
      }));
    }
  };

  const removeItem = (index) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateQuotationForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSave({
      customerName: form.customerName.trim(),
      customerMobile: form.customerMobile.replace(/\D/g, ''),
      customerAddress: form.customerAddress.trim(),
      notes: form.notes.trim(),
      items: form.items.map((item) => ({
        productId: item.productId,
        itemName: item.itemName.trim(),
        unit: item.unit,
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
      })),
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title={quotation ? `Edit Quotation — ${quotation.quotationNumber}` : 'New Quotation / कोटेशन (Estimate)'}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="quotation-form" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : quotation ? 'Update Quotation' : 'Save Quotation'}
          </button>
        </>
      }
    >
      <form id="quotation-form" onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Customer Name (ग्राहकाचे नाव) *</label>
            <input
              type="text"
              className={`form-input ${errors.customerName ? 'input-invalid' : ''}`}
              placeholder="e.g. Rajesh Patil"
              value={form.customerName}
              onChange={(e) => updateField('customerName', e.target.value)}
            />
            <FieldError message={errors.customerName} />
          </div>

          <div className="form-group">
            <label className="form-label">WhatsApp Mobile (मोबाईल क्र.) *</label>
            <input
              type="tel"
              maxLength={12}
              className={`form-input ${errors.customerMobile ? 'input-invalid' : ''}`}
              placeholder="10-digit mobile number"
              value={form.customerMobile}
              onChange={(e) => updateField('customerMobile', e.target.value)}
            />
            <FieldError message={errors.customerMobile} />
          </div>

          <div className="form-group full">
            <label className="form-label">Address (optional)</label>
            <input
              type="text"
              className={`form-input ${errors.customerAddress ? 'input-invalid' : ''}`}
              value={form.customerAddress}
              onChange={(e) => updateField('customerAddress', e.target.value)}
            />
            <FieldError message={errors.customerAddress} />
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, gap: 10, flexWrap: 'wrap' }}>
            <strong>Search Inventory or Add Custom Item</strong>
            <button type="button" className="btn btn-sm btn-secondary" onClick={addCustomItem}>
              + Custom Item (इतर वस्तू)
            </button>
          </div>

          <ProductSearchPicker
            categories={categories}
            placeholder="Search inventory items by name, brand, or category..."
            maxHeight={165}
            showStatusBadge={false}
            showPurchasePrice
            onSelect={addInventoryItem}
          />

          <FieldError message={errors.items} />

          {form.items.length > 0 && (
            <>
              <div className="table-wrap cart-desktop-table" style={{ marginTop: 12 }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th style={{ minWidth: 160 }}>Item Name</th>
                      <th style={{ width: 96 }}>Unit</th>
                      <th style={{ width: 88 }}>Qty</th>
                      <th className="text-right" style={{ width: 98 }}>
                        Buy (खरेदी)
                      </th>
                      <th style={{ width: 112 }}>Rate (₹)</th>
                      <th className="text-right" style={{ width: 105 }}>Total</th>
                      <th style={{ width: 40 }} />
                    </tr>
                  </thead>
                  <tbody>
                    {form.items.map((item, idx) => {
                      const rowErr = errors.itemErrors?.[idx] || {};
                      const hasBuyPrice = item.purchasePrice !== null && item.purchasePrice !== undefined;
                      const belowCost =
                        hasBuyPrice &&
                        item.unitPrice !== '' &&
                        Number(item.unitPrice) > 0 &&
                        Number(item.unitPrice) < Number(item.purchasePrice);
                      return (
                        <tr key={idx}>
                          <td>
                            <input
                              type="text"
                              className={`form-input ${rowErr.itemName ? 'input-invalid' : ''}`}
                              placeholder="Item name"
                              value={item.itemName}
                              onChange={(e) => updateItem(idx, 'itemName', e.target.value)}
                            />
                            {!item.productId && <div className="muted-sub">Custom item</div>}
                            <FieldError message={rowErr.itemName} />
                          </td>
                          <td>
                            <select
                              className="form-select"
                              value={item.unit}
                              onChange={(e) => updateItem(idx, 'unit', e.target.value)}
                            >
                              {UNITS.map((u) => (
                                <option key={u} value={u}>
                                  {u}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <input
                              type="number"
                              inputMode="decimal"
                              step="0.001"
                              className={`form-input ${rowErr.quantity ? 'input-invalid' : ''}`}
                              value={item.quantity}
                              onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                            />
                            <FieldError message={rowErr.quantity} />
                          </td>
                          <td
                            className="text-right font-mono muted-sub"
                            title="Read-only purchase price (not shown on customer PDF)"
                            style={{ whiteSpace: 'nowrap' }}
                          >
                            {hasBuyPrice ? formatCurrency(item.purchasePrice) : '—'}
                          </td>
                          <td>
                            <input
                              type="number"
                              inputMode="decimal"
                              step="0.01"
                              className={`form-input ${rowErr.unitPrice ? 'input-invalid' : ''}`}
                              value={item.unitPrice}
                              onChange={(e) => updateItem(idx, 'unitPrice', e.target.value)}
                            />
                            <FieldError message={rowErr.unitPrice} />
                            {!rowErr.unitPrice && belowCost && (
                              <span className="field-warning">Below cost!</span>
                            )}
                          </td>
                          <td className="text-right font-mono" style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                            {formatCurrency(Number(item.quantity || 0) * Number(item.unitPrice || 0))}
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-ghost btn-icon"
                              onClick={() => removeItem(idx)}
                              aria-label="Remove item"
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
                {form.items.map((item, idx) => {
                  const rowErr = errors.itemErrors?.[idx] || {};
                  const hasBuyPrice = item.purchasePrice !== null && item.purchasePrice !== undefined;
                  const belowCost =
                    hasBuyPrice &&
                    item.unitPrice !== '' &&
                    Number(item.unitPrice) > 0 &&
                    Number(item.unitPrice) < Number(item.purchasePrice);
                  const lineTotal = Number(item.quantity || 0) * Number(item.unitPrice || 0);
                  return (
                    <div key={idx} className="cart-mobile-item">
                      <div className="cart-mobile-head">
                        <div className="form-group" style={{ flex: 1, minWidth: 0 }}>
                          <label className="form-label">Item Name</label>
                          <input
                            type="text"
                            className={`form-input ${rowErr.itemName ? 'input-invalid' : ''}`}
                            placeholder="Item name"
                            value={item.itemName}
                            onChange={(e) => updateItem(idx, 'itemName', e.target.value)}
                          />
                          <FieldError message={rowErr.itemName} />
                          <div className="muted-sub" style={{ marginTop: 2 }}>
                            {item.productId
                              ? hasBuyPrice
                                ? `Buy (खरेदी): ${formatCurrency(item.purchasePrice)}`
                                : 'Inventory item'
                              : 'Custom item (not in inventory)'}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon"
                          style={{ marginTop: 20, flexShrink: 0 }}
                          onClick={() => removeItem(idx)}
                          aria-label={`Remove ${item.itemName || 'item'}`}
                        >
                          <TrashIcon size={17} />
                        </button>
                      </div>

                      <div className="cart-mobile-inputs">
                        <div className="form-group">
                          <label className="form-label">Qty</label>
                          <input
                            type="number"
                            inputMode="decimal"
                            step="0.001"
                            className={`form-input ${rowErr.quantity ? 'input-invalid' : ''}`}
                            value={item.quantity}
                            onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                          />
                          <FieldError message={rowErr.quantity} />
                        </div>

                        <div className="form-group">
                          <label className="form-label">Unit</label>
                          <select
                            className="form-select"
                            value={item.unit}
                            onChange={(e) => updateItem(idx, 'unit', e.target.value)}
                          >
                            {UNITS.map((u) => (
                              <option key={u} value={u}>
                                {u}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Rate (₹)</label>
                        <input
                          type="number"
                          inputMode="decimal"
                          step="0.01"
                          className={`form-input ${rowErr.unitPrice ? 'input-invalid' : ''}`}
                          value={item.unitPrice}
                          onChange={(e) => updateItem(idx, 'unitPrice', e.target.value)}
                        />
                        <FieldError message={rowErr.unitPrice} />
                        {!rowErr.unitPrice && belowCost && (
                          <span className="field-warning">Below cost!</span>
                        )}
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

        <div className="form-group">
          <label className="form-label">Note (optional)</label>
          <input
            type="text"
            className={`form-input ${errors.notes ? 'input-invalid' : ''}`}
            placeholder="Delivery time or brand note..."
            value={form.notes}
            onChange={(e) => updateField('notes', e.target.value)}
          />
          <FieldError message={errors.notes} />
        </div>

        <div className="summary-row grand" style={{ gap: 12 }}>
          <span>एकूण अंदाजे रक्कम (Estimated Total):</span>
          <span className="font-mono" style={{ whiteSpace: 'nowrap' }}>
            {formatCurrency(totalAmount)}
          </span>
        </div>
      </form>
    </Modal>
  );
}
