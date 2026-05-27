<?php

namespace App\Services;

use App\Enums\ActivityLogType;
use App\Enums\UserRole;
use App\Models\User;
use App\Http\Resources\UserResource;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;

class AuthService
{
    public function __construct(
        private ActivityLogService $activityLogService,
        private TwoFactorService $twoFactorService
    ) {}

    public function register(array $data): array
    {
        $user = User::create([
            'name'     => $data['name'],
            'email'    => $data['email'],
            'password' => $data['password'],
            'role'     => UserRole::User->value,
            'email_verified_at' => now(),
        ]);

        // Registration log is handled by UserObserver::created – no need to duplicate.

        $token = $user->createToken('auth_token')->plainTextToken;

        return ['user' => $user, 'token' => $token];
    }

    public function login(string $email, string $password, bool $remember = false): array
    {
        $user = User::where('email', $email)->first();

        if (! $user || ! Hash::check($password, $user->password)) {
            throw new AuthenticationException('Invalid credentials.');
        }

        if ($user->role === UserRole::User) {
            $this->activityLogService->log(
                ActivityLogType::USER_LOGIN_FAILED,
                "Login attempt failed for user \"{$user->name}\" – role 'User' not allowed.",
                $user
            );
            throw new AuthenticationException('Admin only. Users are not allowed.');
        }

        $user->update(['last_active_at' => now()]);

        // If 2FA is enabled → pending token
        if ($user->two_factor_confirmed_at) {
            $pendingToken = $user->createToken(
                '2fa_pending',
                ['2fa-pending'],
                now()->addMinutes(5) // short-lived
            )->plainTextToken;

            return [
                'requires_2fa'  => true,
                'token' => $pendingToken,
                'user'          => UserResource::formatUser($user),
            ];
        }

        // No 2FA → final token directly
        $token = $user->createToken(
            'auth_token',
            ['*'],
            $remember ? now()->addDays(30) : null
        )->plainTextToken;

        // Log successful login
        $this->activityLogService->logAuth(
            $user,
            ActivityLogType::USER_LOGGED_IN,
            "User \"{$user->name}\" logged in."
        );

        return [
            'requires_2fa' => false,
            'user' => UserResource::formatUser($user),
            'token' => $token,
        ];
    }

    public function verifyTwoFactor(User $user, string $code, bool $remember = false): array
    {
        $twoFactorService = app(TwoFactorService::class);

        // Try TOTP first, then recovery code
        $isValid = $this->twoFactorService->verify($user->two_factor_secret, $code);

        if (! $isValid) {
            $isValid = $this->twoFactorService->verifyRecoveryCode($user, $code);
        }

        if (! $isValid) {
            throw new AuthenticationException('Invalid two-factor authentication code.');
        }

        // Revoke the pending token (the one used for this request)
        $user->currentAccessToken()->delete();

        // Issue the final token with full access
        $token = $user->createToken(
            'auth_token',
            ['*'],
            $remember ? now()->addDays(30) : null
        )->plainTextToken;

        // Update last active (already updated in first step, but we can update again)
        $user->update(['last_active_at' => now()]);
        // Log successful login now (if not already logged)
        $this->activityLogService->logAuth(
            $user,
            ActivityLogType::USER_LOGGED_IN,
            "User \"{$user->name}\" logged in with 2FA."
        );

        return [
            'user' => UserResource::formatUser($user),
            'token' => $token
        ];
    }
    public function logout(User $user): void
    {
        $user->currentAccessToken()->delete();

        $this->activityLogService->logAuth(
            $user,
            ActivityLogType::USER_LOGGED_OUT,
            "User \"{$user->name}\" logged out."
        );
    }

    public function sendResetLink(string $email): string
    {
        $user = User::where('email', $email)->first();

        if (! $user) {
            return 'If that email exists, a reset link has been sent.';
        }

        $token = Password::createToken($user);

        // Log the reset request
        $this->activityLogService->logAuth(
            $user,
            ActivityLogType::PASSWORD_RESET_REQUESTED,
            "Password reset requested for \"{$user->name}\"."
        );

        $resetUrl = url("/api/auth/reset-password?token={$token}&email={$email}");

        return $resetUrl;
    }

    public function resetPassword(string $email, string $token, string $newPassword): string
    {
        $user = User::where('email', $email)->first();

        $status = Password::reset(
            ['email' => $email, 'password' => $newPassword, 'password_confirmation' => $newPassword, 'token' => $token],
            function ($user, $password) {
                $user->forceFill(['password' => $password])->save();
            }
        );

        if ($status !== Password::PASSWORD_RESET) {
            throw new \RuntimeException(__($status));
        }

        // Log successful reset (user object is available inside closure, but we can re-fetch or rely on $user)
        // To be safe, we can pass the $user we already have.
        $this->activityLogService->logAuth(
            $user,
            ActivityLogType::PASSWORD_RESET,
            "Password reset completed for \"{$user->name}\"."
        );

        return 'Password has been reset successfully.';
    }

    public function socialLogin(object $socialUser, string $provider): array
    {
        $user = User::where('email', $socialUser->getEmail())->first();

        if (! $user) {
            $user = User::create([
                'name'     => $socialUser->getName() ?? 'Social User',
                'email'    => $socialUser->getEmail(),
                'password' => bcrypt(Str::random(24)),
                'role'     => UserRole::User->value,
                'email_verified_at' => now(),
                'avatar'   => $socialUser->getAvatar(),
            ]);
            // User creation logged by UserObserver::created
        }

        if ($user->role === UserRole::User) {
            $this->activityLogService->log(
                ActivityLogType::USER_LOGIN_FAILED,
                "Social login attempt failed for user \"{$user->name}\" via {$provider} – role 'User' not allowed.",
                $user
            );
            throw new AuthenticationException('Social users with role User cannot access admin panel.');
        }

        $user->update(['last_active_at' => now()]);
        $token = $user->createToken('auth_token')->plainTextToken;

        // Log the social login
        $this->activityLogService->logAuth(
            $user,
            ActivityLogType::USER_LOGGED_IN,
            "User \"{$user->name}\" logged in via {$provider}."
        );

        return [
            'user' => UserResource::formatUser($user),
            'token' => $token
        ];
    }
}