import React, { useState } from "react";
import { useSettingsData } from "../../hooks/settings/useSettingsData";
import GlassCard from "../shared/cards/GlassCard";

const SecurityTab = () => {
  const {
    tokens,
    is2FAEnabled,
    qrCodeSvg,
    is2FASetup,
    changePassword,
    enable2FA,
    confirm2FA,
    disable2FA,
    revokeToken,
    profile,
  } = useSettingsData();

  // Password change state
  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    new_password: "",
    new_password_confirmation: "",
  });
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);

  // 2FA verification code state
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [twoFactorCodeSubmitting, setTwoFactorCodeSubmitting] = useState(false);

  // Revoke confirmation
  const [revokingId, setRevokingId] = useState(null);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordForm.new_password !== passwordForm.new_password_confirmation) {
      alert("New passwords do not match.");
      return;
    }
    setPasswordSubmitting(true);
    const success = await changePassword(passwordForm);
    setPasswordSubmitting(false);
    if (success) {
      setPasswordForm({ current_password: "", new_password: "", new_password_confirmation: "" });
    }
  };

  const handleEnable2FA = () => enable2FA();

  const handleConfirm2FA = async (e) => {
    e.preventDefault();
    if (!twoFactorCode) return;
    setTwoFactorCodeSubmitting(true);
    await confirm2FA(twoFactorCode);
    setTwoFactorCodeSubmitting(false);
    setTwoFactorCode("");
  };

  const handleDisable2FA = async () => {
    if (!twoFactorCode) return;
    setTwoFactorCodeSubmitting(true);
    await disable2FA(twoFactorCode);
    setTwoFactorCodeSubmitting(false);
    setTwoFactorCode("");
  };

  const handleRevoke = async (id) => {
    if (window.confirm("Are you sure you want to revoke this session?")) {
      setRevokingId(id);
      await revokeToken(id);
      setRevokingId(null);
    }
  };

  const currentTokenId = profile?.current_token_id; // Assuming backend returns current token id? Not in profile. We'll fetch it from tokens where is_current is true. But we don't have that in tokens list either. We can compare token id from user's currentAccessToken? Not available. For now, we'll use a simple check: the first token in the list that has is_current flag (we need to add it in backend response). Actually, in the TokenController index, we return is_current. So we can use that.

  const currentSession = tokens.find((t) => t.is_current);

  const handlePasswordInputChange = (e) =>
    setPasswordForm((prev) => ({ ...prev, [e.target.id]: e.target.value }));

  return (
    <div className="settings-tab-content active" id="security-tab">
      <GlassCard className="settings-content-card">
        {/* Change Password */}
        <div className="settings-section">
          <h4 className="settings-section-title">Change Password</h4>
          <form onSubmit={handlePasswordChange}>
            <div className="form-group">
              <label htmlFor="current_password">Current Password</label>
              <div className="password-input-wrapper">
                <input
                  type="password"
                  className="form-control-glass"
                  id="current_password"
                  placeholder="Enter current password"
                  value={passwordForm.current_password}
                  onChange={handlePasswordInputChange}
                  required
                />
                <button type="button" className="password-toggle">
                  <i className="fa-solid fa-eye" />
                </button>
              </div>
            </div>
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <div className="form-group">
                  <label htmlFor="new_password">New Password</label>
                  <div className="password-input-wrapper">
                    <input
                      type="password"
                      className="form-control-glass"
                      id="new_password"
                      placeholder="Enter new password"
                      value={passwordForm.new_password}
                      onChange={handlePasswordInputChange}
                      required
                    />
                    <button type="button" className="password-toggle">
                      <i className="fa-solid fa-eye" />
                    </button>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6">
                <div className="form-group">
                  <label htmlFor="new_password_confirmation">Confirm New Password</label>
                  <div className="password-input-wrapper">
                    <input
                      type="password"
                      className="form-control-glass"
                      id="new_password_confirmation"
                      placeholder="Confirm new password"
                      value={passwordForm.new_password_confirmation}
                      onChange={handlePasswordInputChange}
                      required
                    />
                    <button type="button" className="password-toggle">
                      <i className="fa-solid fa-eye" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div className="settings-actions">
              <button type="submit" className="btn-glass btn-primary" disabled={passwordSubmitting}>
                {passwordSubmitting ? "Updating..." : "Update Password"}
              </button>
              <button
                type="button"
                className="btn-glass"
                onClick={() =>
                  setPasswordForm({ current_password: "", new_password: "", new_password_confirmation: "" })
                }
              >
                Cancel
              </button>
            </div>
          </form>
        </div>

        {/* Two-Factor Authentication */}
        <div className="settings-section">
          <h4 className="settings-section-title">Two-Factor Authentication</h4>
          {!is2FAEnabled && !is2FASetup && (
            <div className="toggle-item">
              <div className="toggle-info">
                <span className="toggle-label">Enable 2FA</span>
                <span className="toggle-desc">Add an extra layer of security to your account</span>
              </div>
              <button className="btn-glass" onClick={handleEnable2FA}>
                Set Up
              </button>
            </div>
          )}
          {is2FASetup && (
            <div className="two-factor-setup">
              <p className="mb-3">Scan this QR code with your authenticator app.</p>
              <div dangerouslySetInnerHTML={{ __html: qrCodeSvg }} style={{ marginBottom: "16px" }} />
              <form onSubmit={handleConfirm2FA}>
                <div className="form-group">
                  <label htmlFor="twoFactorCode">Verification Code</label>
                  <input
                    type="text"
                    className="form-control-glass"
                    id="twoFactorCode"
                    value={twoFactorCode}
                    onChange={(e) => setTwoFactorCode(e.target.value)}
                    placeholder="6-digit code"
                    maxLength={6}
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="btn-glass btn-primary"
                  disabled={twoFactorCodeSubmitting}
                >
                  {twoFactorCodeSubmitting ? "Verifying..." : "Verify & Enable"}
                </button>
              </form>
            </div>
          )}
          {is2FAEnabled && (
            <div className="toggle-item">
              <div className="toggle-info">
                <span className="toggle-label">Two-Factor Authentication is ON</span>
                <span className="toggle-desc">Your account is protected with 2FA.</span>
              </div>
              <div>
                <input
                  type="text"
                  className="form-control-glass me-2"
                  placeholder="6-digit code"
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value)}
                  maxLength={6}
                  style={{ width: "150px", display: "inline-block" }}
                />
                <button
                  className="btn-glass"
                  onClick={handleDisable2FA}
                  disabled={twoFactorCodeSubmitting || !twoFactorCode}
                >
                  {twoFactorCodeSubmitting ? "Disabling..." : "Disable 2FA"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Active Sessions */}
        <div className="settings-section">
          <h4 className="settings-section-title">Active Sessions</h4>
          {tokens.length === 0 ? (
            <p className="text-muted">No active sessions found.</p>
          ) : (
            <div className="session-list">
              {tokens.map((token) => {
                const isCurrent = token.is_current;
                return (
                  <div
                    key={token.id}
                    className={`session-item ${isCurrent ? "current" : ""}`}
                  >
                    <div className="session-info">
                      <div className="session-icon">
                        <i className="fa-solid fa-laptop" />
                      </div>
                      <div className="session-details">
                        <span className="session-name">{token.name}</span>
                        <span className="session-meta">
                          Last used: {token.last_used_at ? new Date(token.last_used_at).toLocaleString() : "N/A"}
                          {isCurrent ? " • Current session" : ""}
                        </span>
                      </div>
                    </div>
                    {isCurrent ? (
                      <span className="session-status active">Active</span>
                    ) : (
                      <button
                        className="btn-revoke"
                        onClick={() => handleRevoke(token.id)}
                        disabled={revokingId === token.id}
                      >
                        {revokingId === token.id ? "Revoking..." : "Revoke"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );
};

export default SecurityTab;