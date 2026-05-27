import { useState } from 'react';
import { useToast } from '../../components/ui/Toast/ToastContext';

const TwoFactorSection = ({
  is2FAEnabled,
  is2FASetup,
  qrCodeSvg,
  twoFactorSecret,
  onEnable,
  onConfirm,
  onDisable,
}) => {
  const { showToast } = useToast();
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showDisableInput, setShowDisableInput] = useState(false);

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (!code) return;
    setSubmitting(true);
    await onConfirm(code);
    setSubmitting(false);
    setCode('');
  };

  const handleDisable = async () => {
    if (!code) return;
    setSubmitting(true);
    await onDisable(code);
    setSubmitting(false);
    setCode('');
    setShowDisableInput(false);
  };

  const copySecret = () => {
    if (twoFactorSecret) {
      navigator.clipboard.writeText(twoFactorSecret);
      showToast('info', 'Copied', 'Secret copied to clipboard.');
    }
  };

  return (
    <div className="settings-section">
      <h4 className="settings-section-title">Two-Factor Authentication</h4>

      {/* Not enabled, not setup */}
      {!is2FAEnabled && !is2FASetup && (
        <div className="toggle-item">
          <div className="toggle-info">
            <span className="toggle-label">Enable 2FA</span>
            <span className="toggle-desc">Add an extra layer of security to your account</span>
          </div>
          <button className="btn-glass" onClick={onEnable}>
            Set Up
          </button>
        </div>
      )}

      {/* Setup phase – QR code + verify */}
      {is2FASetup && (
        <div className="two-factor-setup">
          <p className="mb-2">
            <strong>1.</strong> Scan the QR code with your authenticator app.
          </p>
          <div dangerouslySetInnerHTML={{ __html: qrCodeSvg }} style={{ marginBottom: '12px' }} />
          <p className="mb-3">
            <strong>2.</strong> After scanning, <strong>open your authenticator app</strong> for the 6‑digit code.
          </p>
          {twoFactorSecret && (
            <div className="mb-3">
              <small className="text-muted">
                Can't scan? Enter this secret manually: <code>{twoFactorSecret}</code>
                <button type="button" className="btn-glass btn-sm ms-2" onClick={copySecret}>
                  Copy
                </button>
              </small>
            </div>
          )}
          <form onSubmit={handleConfirm}>
            <div className="form-group">
              <label htmlFor="twoFactorCode">Verification Code</label>
              <input
                type="text"
                className="form-control-glass"
                id="twoFactorCode"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter the 6-digit code"
                maxLength={6}
                required
                autoFocus
              />
            </div>
            <button type="submit" className="btn-glass btn-primary" disabled={submitting}>
              {submitting ? 'Verifying...' : 'Verify & Enable'}
            </button>
          </form>
        </div>
      )}

      {/* Enabled state – option to disable */}
      {is2FAEnabled && (
        <div className="two-factor-enabled">
          <div className="d-flex align-items-center mb-3">
            <span className="badge bg-success me-2">Enabled</span>
            <span>Two-Factor Authentication is protecting your account.</span>
          </div>
          <p className="text-muted small">
            Need to disable 2FA? You can use a recovery code or an authenticator app code.
          </p>
          {!showDisableInput ? (
            <button className="btn-glass btn-outline-danger" onClick={() => setShowDisableInput(true)}>
              Disable 2FA
            </button>
          ) : (
            <div className="border rounded p-3 mt-2">
              <label className="form-label">Enter a 6‑digit code or a recovery code</label>
              <div className="d-flex">
                <input
                  type="text"
                  className="form-control-glass me-2"
                  placeholder="Enter code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  maxLength={6}
                  style={{ width: '200px' }}
                />
                <button
                  className="btn-glass btn-danger"
                  onClick={handleDisable}
                  disabled={submitting || !code}
                >
                  {submitting ? 'Disabling...' : 'Confirm Disable'}
                </button>
                <button
                  className="btn-glass ms-2"
                  onClick={() => {
                    setShowDisableInput(false);
                    setCode('');
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TwoFactorSection;