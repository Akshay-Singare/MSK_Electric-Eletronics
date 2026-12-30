import { useState } from 'react';
import { authApi } from '../../api/authApi';
import { setAuthToken } from '../../api/httpClient';
import { validateChangePasswordForm } from '../../utils/validators';
import FieldError from '../FieldError';

export default function ChangePasswordCard({ notify }) {
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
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
    const validationErrors = validateChangePasswordForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaving(true);
    try {
      const res = await authApi.changePassword(form);
      if (res?.token) {
        setAuthToken(res.token);
      }
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setErrors({});
      notify('Password updated securely! Other active sessions were signed out.', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Change Admin Password (पासवर्ड बदला)</h2>
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit} noValidate className="form-grid">
          <div className="form-group full">
            <label className="form-label">Current Password (सध्याचा पासवर्ड) *</label>
            <input
              type="password"
              className={`form-input ${errors.currentPassword ? 'input-invalid' : ''}`}
              autoComplete="current-password"
              value={form.currentPassword}
              onChange={(e) => updateField('currentPassword', e.target.value)}
            />
            <FieldError message={errors.currentPassword} />
          </div>

          <div className="form-group">
            <label className="form-label">New Password (नवीन पासवर्ड) *</label>
            <input
              type="password"
              className={`form-input ${errors.newPassword ? 'input-invalid' : ''}`}
              autoComplete="new-password"
              value={form.newPassword}
              onChange={(e) => updateField('newPassword', e.target.value)}
            />
            <FieldError message={errors.newPassword} />
          </div>

          <div className="form-group">
            <label className="form-label">Confirm New Password *</label>
            <input
              type="password"
              className={`form-input ${errors.confirmPassword ? 'input-invalid' : ''}`}
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={(e) => updateField('confirmPassword', e.target.value)}
            />
            <FieldError message={errors.confirmPassword} />
          </div>

          <div className="form-group full" style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-warning" disabled={saving}>
              {saving ? 'Updating...' : 'Change Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
