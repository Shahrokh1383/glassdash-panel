import { useState } from 'react';

const PasswordSection = ({ onSubmit, submitting }) => {
  const [form, setForm] = useState({
    current_password: '',
    new_password: '',
    new_password_confirmation: '',
  });

  // Track visibility per field
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [passwordError, setPasswordError] = useState('');

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.id]: e.target.value }));

  const toggleVisibility = (field) => {
    setShowPassword((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.new_password.length < 8) {
        setPasswordError('Password must be at least 8 characters.');
        return;
    }
    if (!/[0-9]/.test(form.new_password)) {
        setPasswordError('Password must contain at least one number.');
        return;
    }
    setPasswordError('');
    if (form.new_password !== form.new_password_confirmation) {
        alert('New passwords do not match.');
        return;
    }
    onSubmit(form);
  };

  const reset = () =>
    setForm({ current_password: '', new_password: '', new_password_confirmation: '' });

  return (
    <div className="settings-section">
      <h4 className="settings-section-title">Change Password</h4>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="current_password">Current Password</label>
          <div className="password-input-wrapper">
            <input
              type={showPassword.current ? 'text' : 'password'}
              className="form-control-glass"
              id="current_password"
              placeholder="Enter current password"
              value={form.current_password}
              onChange={handleChange}
              required
            />
            {passwordError && <div style={{ color: 'var(--coral)', fontSize: '0.85rem', marginTop: '0.25rem' }}>{passwordError}</div>}
            <button
              type="button"
              className="password-toggle"
              onClick={() => toggleVisibility('current')}
            >
              <i className={`fa-solid ${showPassword.current ? 'fa-eye-slash' : 'fa-eye'}`} />
            </button>
          </div>
        </div>
        <div className="row g-3">
          <div className="col-12 col-md-6">
            <div className="form-group">
              <label htmlFor="new_password">New Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword.new ? 'text' : 'password'}
                  className="form-control-glass"
                  id="new_password"
                  placeholder="Enter new password"
                  value={form.new_password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => toggleVisibility('new')}
                >
                  <i className={`fa-solid ${showPassword.new ? 'fa-eye-slash' : 'fa-eye'}`} />
                </button>
              </div>
            </div>
          </div>
          <div className="col-12 col-md-6">
            <div className="form-group">
              <label htmlFor="new_password_confirmation">Confirm New Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword.confirm ? 'text' : 'password'}
                  className="form-control-glass"
                  id="new_password_confirmation"
                  placeholder="Confirm new password"
                  value={form.new_password_confirmation}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => toggleVisibility('confirm')}
                >
                  <i className={`fa-solid ${showPassword.confirm ? 'fa-eye-slash' : 'fa-eye'}`} />
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="settings-actions">
          <button type="submit" className="btn-glass btn-primary" disabled={submitting}>
            {submitting ? 'Updating...' : 'Update Password'}
          </button>
          <button type="button" className="btn-glass" onClick={reset}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default PasswordSection;