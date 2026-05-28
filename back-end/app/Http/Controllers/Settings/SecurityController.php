<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\ChangePasswordRequest;
use App\Http\Requests\Settings\ConfirmTwoFactorRequest;
use App\Http\Requests\Settings\DisableTwoFactorRequest;
use App\Services\TwoFactorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;

class SecurityController extends Controller
{
    protected TwoFactorService $twoFactorService;

    public function __construct(TwoFactorService $twoFactorService)
    {
        $this->twoFactorService = $twoFactorService;
    }

    public function changePassword(ChangePasswordRequest $request): JsonResponse
    {
        $user = auth()->user();

        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json([
                'message' => 'Current password is incorrect.',
                'errors' => ['current_password' => ['Current password is incorrect.']],
            ], 422);
        }

        $user->password = $request->new_password;
        $user->save();

        return response()->json(['message' => 'Password changed successfully.']);
    }

    public function enableTwoFactor(): JsonResponse
    {
        $user = auth()->user();

        if ($user->two_factor_confirmed_at) {
            return response()->json(['message' => 'Two-factor authentication is already enabled.'], 409);
        }

        $secret = $this->twoFactorService->generateSecret();
        // Store the secret but not yet confirmed
        $this->twoFactorService->enableForUser($user, $secret);

        $qrCodeSvg = $this->twoFactorService->generateQrCodeSvg($user->email, $secret);

        return response()->json([
            'message' => 'Use your authenticator app to scan the QR code.',
            'secret' => $secret, // optional, for manual entry
            'qr_code' => $qrCodeSvg, // inline SVG
        ]);
    }

    public function confirmTwoFactor(ConfirmTwoFactorRequest $request): JsonResponse
    {
        $user = auth()->user();

        if (!$user->two_factor_secret) {
            return response()->json(['message' => 'Two-factor setup not initiated.'], 400);
        }

        if ($this->twoFactorService->verify($user->two_factor_secret, $request->code)) {
            $recoveryCodes = $this->twoFactorService->confirm($user);
            return response()->json([
                'message' => 'Two-factor authentication enabled successfully.',
                'recovery_codes' => $recoveryCodes, // show only this time
                ]);
        }

        return response()->json([
            'message' => 'Invalid verification code.',
            'errors' => ['code' => ['The provided code is invalid.']],
        ], 422);
    }

    public function disableTwoFactor(DisableTwoFactorRequest $request): JsonResponse
    {
        $user = auth()->user();

        if (!$user->two_factor_confirmed_at) {
            return response()->json(['message' => 'Two-factor authentication is not enabled.'], 400);
        }

        $code = $request->code;

        // First try standard TOTP verification
        $totpValid = $this->twoFactorService->verify($user->two_factor_secret, $code);

        // If TOTP fails, try recovery code
        if (!$totpValid && !$this->twoFactorService->verifyRecoveryCode($user, $code)) {
            return response()->json([
                'message' => 'Invalid verification code or recovery code.',
                'errors' => ['code' => ['The provided code is invalid.']],
            ], 422);
        }

        // Optionally, if a recovery code was used, you could "consume" it here
        // (e.g., replace it with a new one or mark it as used).
        // For now, we simply disable 2FA.
        $this->twoFactorService->disable($user);

        return response()->json(['message' => 'Two-factor authentication disabled successfully.']);
    }
}