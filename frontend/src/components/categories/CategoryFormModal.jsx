import { useState } from 'react';
import { validateCategoryForm } from '../../utils/validators';
import FieldError from '../FieldError';
import Modal from '../Modal';

export default function CategoryFormModal({ open, category, saving, onClose, onSave }) {
  const [form, setForm] = useState({
    name: category?.name || '',
    description: category?.description || '',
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
    const validationErrors = validateCategoryForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSave({
      name: form.name.trim(),
      description: form.description.trim(),
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={category ? 'Edit Category' : 'Add New Category (नवीन प्रकार)'}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="category-form" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : category ? 'Update Category' : 'Save Category'}
          </button>
        </>
      }
    >
      <form id="category-form" onSubmit={handleSubmit} noValidate className="form-grid">
        <div className="form-group full">
          <label className="form-label">Category Name (प्रकार नाव) *</label>
          <input
            type="text"
            className={`form-input ${errors.name ? 'input-invalid' : ''}`}
            placeholder="e.g. Wire, Fan, Switch, Bulb"
            value={form.name}
            onChange={(e) => updateField('name', e.target.value)}
          />
          <FieldError message={errors.name} />
        </div>
        <div className="form-group full">
          <label className="form-label">Description (optional)</label>
          <textarea
            className={`form-textarea ${errors.description ? 'input-invalid' : ''}`}
            placeholder="Short note about this category..."
            value={form.description}
            onChange={(e) => updateField('description', e.target.value)}
          />
          <FieldError message={errors.description} />
        </div>
      </form>
    </Modal>
  );
}
