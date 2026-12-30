import { useState } from 'react';
import { validateCustomerForm } from '../../utils/validators';
import FieldError from '../FieldError';
import Modal from '../Modal';

export default function CustomerFormModal({ open, customer, saving, onClose, onSave }) {
  const [form, setForm] = useState({
    name: customer?.name || '',
    mobile: customer?.mobile || '',
    address: customer?.address || '',
    notes: customer?.notes || '',
  });
  const [errors, setErrors] = useState({});

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateCustomerForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSave({
      name: form.name.trim(),
      mobile: form.mobile.replace(/\D/g, ''),
      address: form.address.trim(),
      notes: form.notes.trim(),
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={customer ? 'Edit Customer' : 'Add New Customer'}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="customer-form" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : customer ? 'Update' : 'Save Customer'}
          </button>
        </>
      }
    >
      <form id="customer-form" onSubmit={handleSubmit} noValidate className="form-grid">
        <div className="form-group">
          <label className="form-label">Name (नाव) *</label>
          <input
            type="text"
            className={`form-input ${errors.name ? 'input-invalid' : ''}`}
            placeholder="e.g. Rajesh Patil"
            value={form.name}
            onChange={(e) => updateField('name', e.target.value)}
          />
          <FieldError message={errors.name} />
        </div>
        <div className="form-group">
          <label className="form-label">Mobile (मोबाईल) *</label>
          <input
            type="tel"
            maxLength={12}
            className={`form-input ${errors.mobile ? 'input-invalid' : ''}`}
            placeholder="10-digit mobile number"
            value={form.mobile}
            onChange={(e) => updateField('mobile', e.target.value)}
          />
          <FieldError message={errors.mobile} />
        </div>
        <div className="form-group full">
          <label className="form-label">Address / Village</label>
          <input
            type="text"
            className={`form-input ${errors.address ? 'input-invalid' : ''}`}
            value={form.address}
            onChange={(e) => updateField('address', e.target.value)}
          />
          <FieldError message={errors.address} />
        </div>
        <div className="form-group full">
          <label className="form-label">Notes</label>
          <textarea
            className={`form-textarea ${errors.notes ? 'input-invalid' : ''}`}
            value={form.notes}
            onChange={(e) => updateField('notes', e.target.value)}
          />
          <FieldError message={errors.notes} />
        </div>
      </form>
    </Modal>
  );
}
