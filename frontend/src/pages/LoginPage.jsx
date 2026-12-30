import { useState } from 'react';
import { authApi } from '../api/authApi';
import { setAuthToken } from '../api/httpClient';
import shopLogo from '../assets/msk-logo.jpg';
import FieldError from '../components/FieldError';
import { validateLoginForm } from '../utils/validators';

export default function LoginPage({ shopSettings, onLoginSuccess, onBackHome }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const validationErrors = validateLoginForm(username, password);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      const result = await authApi.login(username.trim(), password);
      setAuthToken(result.token);
      onLoginSuccess(result.username);
    } catch (err) {
      setError(err.message || 'Invalid username or password');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <button type="button" className="login-logo-btn" onClick={onBackHome} title="Back to Home">
          <img src={shopLogo} alt="MSK Electric & Electronics" className="login-logo" />
        </button>

        <h1 className="login-title">Owner Login</h1>
        <p className="login-subtitle">
          {shopSettings?.shopName || 'MSK Electric & Electronics'}
        </p>

        {error && (
          <div className="alert alert-danger" style={{ marginBottom: 14, textAlign: 'left' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="login-form">
          <div className="form-group">
            <label className="form-label" style={{ color: '#cbd5e1' }}>
              Username
            </label>
            <input
              type="text"
              className={`form-input ${errors.username ? 'input-invalid' : ''}`}
              autoComplete="username"
              placeholder="Enter username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (errors.username) setErrors((p) => ({ ...p, username: '' }));
              }}
            />
            <FieldError message={errors.username} />
          </div>

          <div className="form-group">
            <label className="form-label" style={{ color: '#cbd5e1' }}>
              Password
            </label>
            <input
              type="password"
              className={`form-input ${errors.password ? 'input-invalid' : ''}`}
              autoComplete="current-password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((p) => ({ ...p, password: '' }));
              }}
            />
            <FieldError message={errors.password} />
          </div>

          <button type="submit" className="btn btn-gold btn-lg" disabled={submitting} style={{ width: '100%' }}>
            {submitting ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <button type="button" className="login-back-link" onClick={onBackHome}>
          ← Back to Home Page
        </button>
      </div>
    </div>
  );
}
