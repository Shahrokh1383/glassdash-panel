<?php

namespace App\Services;

use App\Models\User;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;
use PragmaRX\Google2FA\Google2FA;

class TwoFactorService
{
    protected Google2FA $google2fa;

    public function __construct()
    {
        $this->google2fa = new Google2FA();
    }

    /**
     * Generate a new secret key.
     */
    public function generateSecret(): string
    {
        return $this->google2fa->generateSecretKey();
    }

    /**
     * Generate a QR code SVG for the given holder and secret.
     */
    public function generateQrCodeSvg(string $holderEmail, string $secret): string
    {
        $company = config('app.name', 'Laravel');
        $otpauthUrl = $this->google2fa->getQRCodeUrl($company, $holderEmail, $secret);

        $renderer = new ImageRenderer(
            new RendererStyle(200),
            new SvgImageBackEnd()
        );
        $writer = new Writer($renderer);

        return $writer->writeString($otpauthUrl);
    }

    /**
     * Verify a one-time code against the secret.
     */
    public function verify(string $secret, string $code): bool
    {
        if (empty($secret) || empty($code)) {
            return false;
        }
        return $this->google2fa->verifyKey($secret, $code);
    }

    /**
     * Enable 2FA for a user (store secret but not yet confirmed).
     */
    public function enableForUser(User $user, string $secret): void
    {
        $user->two_factor_secret = $secret;
        $user->two_factor_confirmed_at = null;
        $user->save();
    }

    /**
     * Confirm 2FA for a user (set the confirmation timestamp).
     */
    public function confirm(User $user): void
    {
        $user->two_factor_confirmed_at = now();
        $user->save();
    }

    /**
     * Disable 2FA for a user (clear secrets).
     */
    public function disable(User $user): void
    {
        $user->two_factor_secret = null;
        $user->two_factor_recovery_codes = null;
        $user->two_factor_confirmed_at = null;
        $user->save();
    }
}