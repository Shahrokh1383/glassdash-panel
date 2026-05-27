import { useState, useCallback } from 'react';
import { useSettingsData } from '../../hooks/settings/useSettingsData';
import GlassCard from '../shared/cards/GlassCard';
import RecoveryCodesPanel from './RecoveryCodesPanel';
import PasswordSection from './PasswordSection';
import TwoFactorSection from './TwoFactorSection';
import SessionsSection from './SessionsSection';

const SecurityTab = () => {
  const {
    tokens,
    is2FAEnabled,
    qrCodeSvg,
    twoFactorSecret,
    is2FASetup,
    recoveryCodes,
    setRecoveryCodes,
    changePassword,
    enable2FA,
    confirm2FA,
    disable2FA,
    revokeToken,
  } = useSettingsData();

  const [passwordSubmitting, setPasswordSubmitting] = useState(false);

  const handlePasswordSubmit = useCallback(
    async (form) => {
      setPasswordSubmitting(true);
      await changePassword(form);
      setPasswordSubmitting(false);
    },
    [changePassword]
  );

  return (
    <div className="settings-tab-content active" id="security-tab">
      <GlassCard className="settings-content-card">
        {recoveryCodes && recoveryCodes.length > 0 && (
          <RecoveryCodesPanel codes={recoveryCodes} onDismiss={() => setRecoveryCodes(null)} />
        )}

        <PasswordSection onSubmit={handlePasswordSubmit} submitting={passwordSubmitting} />

        <TwoFactorSection
          is2FAEnabled={is2FAEnabled}
          is2FASetup={is2FASetup}
          qrCodeSvg={qrCodeSvg}
          twoFactorSecret={twoFactorSecret}
          onEnable={enable2FA}
          onConfirm={confirm2FA}
          onDisable={disable2FA}
        />

        <SessionsSection tokens={tokens} onRevoke={revokeToken} />
      </GlassCard>
    </div>
  );
};

export default SecurityTab;