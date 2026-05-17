<?php

namespace App\Services;

use App\Models\User;
use App\Enums\UserRole;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;

class AuthService
{
    public function register(array $data): array
    {
        $user = User::create([
            'name'     => $data['name'],
            'email'    => $data['email'],
            'password' => $data['password'],
            'role'     => UserRole::User->value,
            'email_verified_at' => now(),
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return ['user' => $user, 'token' => $token];
    }

    public function login(string $email, string $password, bool $remember = false): array
    {
        $user = User::where('email', $email)->first();

        if (! $user || ! Hash::check($password, $user->password)) {
            throw new AuthenticationException('Invalid credentials.');
        }

        if ($user->role === UserRole::User->value) {
            throw new AuthenticationException('Admin only. Users are not allowed.');
        }

        $user->update(['last_active_at'=>now()]);

        $token = $user->createToken(
            'auth_token',
            ['*'],
            $remember ? now()->addDays(30) : null
        )->plainTextToken;

        return ['user' => $user, 'token' => $token];

    }

    public function logout(User $user): void
    {
        $user->currentAccessToken()->delete();
    }

    /**
    * Generate a password reset token and return the reset link (mock email).
    */
    public function sendResetLink(string $email): string
    {
        $user = User::where('email', $email)->first();

        if (! $user) {
            // Return a generic message to avoid user enumeration
            return 'If that email exists, a reset link has been sent.';
        }

        // Create token using Laravel's password broker
        $token = Password::createToken($user);

        // In a real app you'd send an email. For demo we return the link directly.
        $resetUrl = url("/api/auth/reset-password?token={$token}&email={$email}");

        return $resetUrl;
    }

    public function resetPassword(string $email, string $token, string $newPassword): string
    {
        $status = Password::reset(
            ['email' => $email, 'password' => $newPassword, 'password_confirmation' => $newPassword, 'token' => $token],
            function ($user, $password) {
                $user->forceFill(['password' => $password])->save();
            }
        );

        if ($status !== Password::PASSWORD_RESET) {
            throw new \RuntimeException(__($status));
        }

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
        }

        if ($user->role === UserRole::User->value) {
            throw new AuthenticationException('Social users with role User cannot access admin panel.');
        }

        $user->update(['last_active_at' => now()]);
        $token = $user->createToken('auth_token')->plainTextToken;

        return ['user' => $user, 'token' => $token];
    }
}