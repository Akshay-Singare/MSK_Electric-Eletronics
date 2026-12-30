import { useState } from 'react';
import { authApi } from '../../api/authApi';
import { setAuthToken } from '../../api/httpClient';
import { validateAdminProfileForm } from '../../utils/validators';
import FieldError from '../FieldError';

export default function AdminProfileCard({ initialProfile, onProfileUpdated, notify }) {
  const [form, setForm] = useState({
    username: initialProfile?.username || '',
    fullName: initialProfile?.fullName || '',
    phone: initialProfile?.phone || '',
    email: initialProfile?.email || '',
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
    const validationErrors = validateAdminProfileForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaving(true);
    try {
      const response = await authApi.updateProfile({
        username: form.username.trim(),
        fullName: form.fullName.trim(),
        phone: form.phone.replace(/\D/g, ''),
        email: form.email.trim(),
      });
      if (response.token) {
        setAuthToken(response.token);
      }
      onProfileUpdated?.(response.profile);
      notify('Admin details updated successfully!', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Admin Account Details (ॲडमिन माहिती)</h2>
        <span className="badge badge-info">{initialProfile?.role || 'ADMIN'}</span>
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit} noValidate className="form-grid">
          <div className="form-group">
            <label className="form-label">Login Username *</label>
            <input
              type="text"
              className={`form-input ${errors.username ? 'input-invalid' : ''}`}
              value={form.username}
              onChange={(e) => updateField('username', e.target.value)}
            />
            <FieldError message={errors.username} />
          </div>

          <div className="form-group">
            <label className="form-label">Full Name (पूर्ण नाव)</label>
            <input
              type="text"
              className={`form-input ${errors.fullName ? 'input-invalid' : ''}`}
              placeholder="Admin full name"
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
            />
            <FieldError message={errors.fullName} />
          </div>

          <div className="form-group">
            <label className="form-label">Personal Mobile</label>
            <input
              type="tel"
              maxLength={12}
              className={`form-input ${errors.phone ? 'input-invalid' : ''}`}
              placeholder="10-digit number"
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
            />
            <FieldError message={errors.phone} />
          </div>

          <div className="form-group">
            <label className="form-label">Email (optional)</label>
            <input
              type="email"
              className={`form-input ${errors.email ? 'input-invalid' : ''}`}
              placeholder="name@example.com"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
            />
            <FieldError message={errors.email} />
          </div>

          <div className="form-group full" style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Update Admin Details'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
