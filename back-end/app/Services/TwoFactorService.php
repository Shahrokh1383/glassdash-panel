<?php

namespace App\Services;

use App\Models\User;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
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
    public function verify(string $secret, string $code, int $window = 2): bool
    {
        if (empty($secret) || empty($code)) {
            return false;
        }
        return $this->google2fa->verifyKey($secret, $code, $window);
    }

    /**
     * Generate a fresh set of recovery codes.
     * Returns the plaintext codes (for the user to see once).
     */
    public function generateRecoveryCodes(): array
    {
        return collect(range(1, 8))->map(function () {
            return Str::random(10);
        })->toArray();
    }

    /**
     * Hash an array of plaintext codes.
     */
    public function hashRecoveryCodes(array $codes): array
    {
        return array_map(fn ($code) => Hash::make($code), $codes);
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
     * Confirm 2FA and generate recovery codes.
     * Returns the plaintext recovery codes.
     */
    public function confirm(User $user): array
    {
        $plainCodes = $this->generateRecoveryCodes();
        $hashedCodes = $this->hashRecoveryCodes($plainCodes);

        $user->two_factor_confirmed_at = now();
        $user->two_factor_recovery_codes = json_encode($hashedCodes);
        $user->save();

        return $plainCodes;
    }

    /**
     * Verify a recovery code.
     */
    public function verifyRecoveryCode(User $user, string $code): bool
    {
        $hashedCodes = json_decode($user->two_factor_recovery_codes, true) ?? [];
        foreach ($hashedCodes as $hash) {
            if (Hash::check($code, $hash)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Replace a used recovery code (if we choose to implement that later).
     */
    public function replaceRecoveryCode(User $user, string $usedCode): ?string
    {
        $hashedCodes = json_decode($user->two_factor_recovery_codes, true) ?? [];
        $newPlainCode = Str::random(10);
        $newHash = Hash::make($newPlainCode);

        foreach ($hashedCodes as $index => $hash) {
            if (Hash::check($usedCode, $hash)) {
                $hashedCodes[$index] = $newHash;
                $user->two_factor_recovery_codes = json_encode($hashedCodes);
                $user->save();
                return $newPlainCode;
            }
        }
        return null;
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