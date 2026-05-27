import { useState, useEffect, useCallback } from "react";
import { useToast } from "../../components/ui/Toast/ToastContext";
import { settingsService } from "../../services/settings/settingsService";

export function useSettingsData() {
  const { showToast } = useToast();

  const [profile, setProfile] = useState(null);
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 2FA state
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const [qrCodeSvg, setQrCodeSvg] = useState(null);
  const [twoFactorSecret, setTwoFactorSecret] = useState(null);
  const [is2FASetup, setIs2FASetup] = useState(false); // after enable but before confirm
  const [recoveryCodes, setRecoveryCodes] = useState(null);

  // Fetch initial data
  const fetchProfile = useCallback(async () => {
    try {
      const res = await settingsService.getProfile();
      const data = res.data.data;
      setProfile(data);
      setIs2FAEnabled(!!data.two_factor_confirmed_at); // adjust based on actual response
    } catch (err) {
      setError(err);
    }
  }, []);

  const fetchTokens = useCallback(async () => {
    try {
      const res = await settingsService.getTokens();
      setTokens(res.data.data);
    } catch (err) {
      // ignore, tokens may fail silently
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await Promise.all([fetchProfile(), fetchTokens()]);
      setLoading(false);
    };
    load();
  }, [fetchProfile, fetchTokens]);

  // Profile mutations
  const updateProfile = useCallback(
    async (data) => {
      try {
        await settingsService.updateProfile(data);
        await fetchProfile();
        showToast("success", "Success", "Profile updated successfully.");
        return true;
      } catch (err) {
        const msg = err.response?.data?.message || "Failed to update profile.";
        showToast("error", "Error", msg);
        return false;
      }
    },
    [fetchProfile, showToast]
  );

  const handleAvatarDelete = useCallback(async () => {
    try {
      await settingsService.deleteAvatar();
      setProfile(prev => ({ ...prev, avatar: null }));
      showToast("success", "Deleted", "Avatar removed.");
      return null;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to delete avatar.";
      showToast("error", "Error", msg);
      return null; // still return null even on failure so component can decide
    }
  }, [showToast]);

  const handleAvatarUpload = useCallback(
    async (file) => {
      try {
        const res = await settingsService.uploadAvatar(file);
        const avatarUrl = res.data.avatar_url;
        setProfile((prev) => ({ ...prev, avatar: avatarUrl }));
        showToast("success", "Success", "Avatar updated successfully.");
        return avatarUrl;
      } catch (err) {
        const msg = err.response?.data?.message || "Failed to upload avatar.";
        showToast("error", "Error", msg);
        return null;
      }
    },
    [showToast]
  );

  // Password
  const changePassword = useCallback(
    async (data) => {
      try {
        await settingsService.changePassword(data);
        showToast("success", "Success", "Password changed successfully.");
        return true;
      } catch (err) {
        const msg = err.response?.data?.message || "Password change failed.";
        showToast("error", "Error", msg);
        return false;
      }
    },
    [showToast]
  );

  // 2FA flow
  const enable2FA = useCallback(async () => {
    try {
      const res = await settingsService.enable2FA();
      setQrCodeSvg(res.data.qr_code);
      setTwoFactorSecret(res.data.secret);
      setIs2FASetup(true);
      showToast("info", "2FA Setup", "Scan the QR code with your authenticator app.");
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to initiate 2FA.";
      showToast("error", "Error", msg);
    }
  }, [showToast]);

  const confirm2FA = useCallback(
    async (code) => {
      try {
        const res = await settingsService.confirm2FA(code);
        setIs2FAEnabled(true);
        setIs2FASetup(false);
        setQrCodeSvg(null);
        // Store recovery codes for display
        if (res.data.recovery_codes) {
          setRecoveryCodes(res.data.recovery_codes);
        }
        showToast("success", "2FA Enabled", "Two-factor authentication is now active.");
        return res.data.recovery_codes;   // return them for immediate use
      } catch (err) {
        const msg = err.response?.data?.message || "Invalid verification code.";
        showToast("error", "Error", msg);
        return null;
      }
    },
    [showToast]
  );

  const disable2FA = useCallback(
    async (code) => {
      try {
        await settingsService.disable2FA(code);
        setIs2FAEnabled(false);
        setRecoveryCodes(null);
        showToast("success", "2FA Disabled", "Two-factor authentication has been turned off.");
      } catch (err) {
        const msg = err.response?.data?.message || "Failed to disable 2FA.";
        showToast("error", "Error", msg);
      }
    },
    [showToast]
  );

  // Token management
  const revokeToken = useCallback(
    async (id) => {
      try {
        await settingsService.revokeToken(id);
        setTokens((prev) => prev.filter((t) => t.id !== id));
        showToast("success", "Revoked", "Session has been revoked.");
      } catch (err) {
        const msg = err.response?.data?.message || "Could not revoke token.";
        showToast("error", "Error", msg);
      }
    },
    [showToast]
  );

  return {
    profile,
    tokens,
    loading,
    error,
    is2FAEnabled,
    qrCodeSvg,
    twoFactorSecret,
    is2FASetup,
    recoveryCodes,
    setRecoveryCodes,
    updateProfile,
    handleAvatarUpload,
    handleAvatarDelete,
    changePassword,
    enable2FA,
    confirm2FA,
    disable2FA,
    revokeToken,
  };
}