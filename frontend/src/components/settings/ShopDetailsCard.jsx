import { useState } from 'react';
import { settingsApi } from '../../api/settingsApi';
import { DEFAULT_SHOP_SETTINGS } from '../../constants/appConstants';
import { validateShopSettingsForm } from '../../utils/validators';
import FieldError from '../FieldError';

export default function ShopDetailsCard({ shopSettings, onSettingsSaved, notify }) {
  const [form, setForm] = useState(shopSettings || DEFAULT_SHOP_SETTINGS);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateShopSettingsForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaving(true);
    try {
      const updated = await settingsApi.update(form);
      onSettingsSaved(updated);
      notify('Shop settings saved to database!', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Shop Details (दुकान माहिती — बिल, PDF, Home Page)</h2>
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit} noValidate className="form-grid">
          <div className="form-group">
            <label className="form-label">Shop Name (English) *</label>
            <input
              type="text"
              className={`form-input ${errors.shopName ? 'input-invalid' : ''}`}
              value={form.shopName || ''}
              onChange={(e) => updateField('shopName', e.target.value)}
            />
            <FieldError message={errors.shopName} />
          </div>

          <div className="form-group">
            <label className="form-label">दुकानाचे नाव (Marathi)</label>
            <input
              type="text"
              className="form-input"
              value={form.shopNameMarathi || ''}
              onChange={(e) => updateField('shopNameMarathi', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Owner Name (मालकाचे नाव)</label>
            <input
              type="text"
              className="form-input"
              value={form.ownerName || ''}
              onChange={(e) => updateField('ownerName', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Shop Contact Number(s)</label>
            <input
              type="text"
              className={`form-input ${errors.phone ? 'input-invalid' : ''}`}
              placeholder="e.g. 9689877848, 8956254047"
              value={form.phone || ''}
              onChange={(e) => updateField('phone', e.target.value)}
            />
            <FieldError message={errors.phone} />
            {!errors.phone && (
              <span className="form-hint">Separate multiple 10-digit numbers with a comma.</span>
            )}
          </div>

          <div className="form-group full">
            <label className="form-label">Shop Address (पत्ता)</label>
            <textarea
              className={`form-textarea ${errors.address ? 'input-invalid' : ''}`}
              value={form.address || ''}
              onChange={(e) => updateField('address', e.target.value)}
            />
            <FieldError message={errors.address} />
          </div>

          <div className="form-group full">
            <label className="form-label">WhatsApp &amp; Bill Footer Message (Marathi)</label>
            <textarea
              className={`form-textarea ${errors.footerMessageMarathi ? 'input-invalid' : ''}`}
              value={form.footerMessageMarathi || ''}
              onChange={(e) => updateField('footerMessageMarathi', e.target.value)}
            />
            <FieldError message={errors.footerMessageMarathi} />
          </div>

          <div className="form-group full" style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Shop Details'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
