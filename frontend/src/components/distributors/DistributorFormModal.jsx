import { useState } from 'react';
import { validateDistributorForm } from '../../utils/validators';
import { digitsOnly } from '../../utils/validators/validationHelpers';
import FieldError from '../FieldError';
import Modal from '../Modal';

const EMPTY_FORM = {
  name: '',
  phone: '',
  address: '',
  gstNumber: '',
  notes: '',
};

function buildInitial(distributor) {
  if (!distributor) return EMPTY_FORM;
  return {
    name: distributor.name || '',
    phone: distributor.phone || '',
    address: distributor.address || '',
    gstNumber: distributor.gstNumber || '',
    notes: distributor.notes || '',
  };
}

export default function DistributorFormModal({ open, distributor, saving, onClose, onSave }) {
  const [form, setForm] = useState(() => buildInitial(distributor));
  const [errors, setErrors] = useState({});

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateDistributorForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    onSave({
      name: form.name.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      gstNumber: form.gstNumber.trim().toUpperCase(),
      notes: form.notes.trim(),
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={distributor ? 'Edit Distributor (वितरक माहिती)' : 'Add New Distributor (नवीन वितरक)'}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="distributor-form" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : distributor ? 'Update Distributor' : 'Save Distributor'}
          </button>
        </>
      }
    >
      <form id="distributor-form" onSubmit={handleSubmit} noValidate className="form-grid">
        <div className="form-group full">
          <label className="form-label">Distributor / Supplier Name (वितरकाचे नाव) *</label>
          <input
            type="text"
            maxLength={140}
            className={`form-input ${errors.name ? 'input-invalid' : ''}`}
            placeholder="e.g. Pune Electric Wholesale"
            value={form.name}
            onChange={(e) => updateField('name', e.target.value)}
          />
          <FieldError message={errors.name} />
        </div>

        <div className="form-group">
          <label className="form-label">Mobile / Phone (optional)</label>
          <input
            type="tel"
            inputMode="numeric"
            maxLength={10}
            className={`form-input ${errors.phone ? 'input-invalid' : ''}`}
            placeholder="10-digit mobile number"
            value={form.phone}
            onChange={(e) => updateField('phone', digitsOnly(e.target.value).slice(0, 10))}
          />
          <FieldError message={errors.phone} />
        </div>

        <div className="form-group">
          <label className="form-label">GST Number (optional)</label>
          <input
            type="text"
            maxLength={15}
            className={`form-input ${errors.gstNumber ? 'input-invalid' : ''}`}
            placeholder="e.g. 27ABCDE1234F1Z5"
            value={form.gstNumber}
            onChange={(e) =>
              updateField('gstNumber', e.target.value.toUpperCase().replace(/\s+/g, '').slice(0, 15))
            }
          />
          <FieldError message={errors.gstNumber} />
        </div>

        <div className="form-group full">
          <label className="form-label">Address / City (optional)</label>
          <input
            type="text"
            maxLength={300}
            className={`form-input ${errors.address ? 'input-invalid' : ''}`}
            placeholder="e.g. Market Yard, Pune"
            value={form.address}
            onChange={(e) => updateField('address', e.target.value)}
          />
          <FieldError message={errors.address} />
        </div>

        <div className="form-group full">
          <label className="form-label">Notes (optional)</label>
          <textarea
            maxLength={300}
            className={`form-textarea ${errors.notes ? 'input-invalid' : ''}`}
            placeholder="Brands supplied, payment terms, etc."
            value={form.notes}
            onChange={(e) => updateField('notes', e.target.value)}
          />
          <FieldError message={errors.notes} />
        </div>
      </form>
    </Modal>
  );
}
