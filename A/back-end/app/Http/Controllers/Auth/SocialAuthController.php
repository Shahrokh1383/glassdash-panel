<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Services\AuthService;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class SocialAuthController extends Controller
{
    public function __construct(private AuthService $authService) {}

    /**
     * Redirect to mock OAuth consent page.
     */
    public function redirect(string $provider): JsonResponse
    {
        $allowed = ['google', 'apple', 'github'];
        if (! in_array($provider, $allowed)) {
            return response()->json(['message' => 'Unsupported provider.'], 400);
        }

        // Build URL to our mock consent page
        $redirectUri = url("/api/auth/{$provider}/callback");
        $state = bin2hex(random_bytes(16));

        $query = http_build_query([
            'redirect_uri' => $redirectUri,
            'state' => $state,
        ]);

        $consentUrl = url("/oauth/mock/{$provider}?{$query}");

        return response()->json(['redirect_url' => $consentUrl]);
    }

    /**
     * Handle callback from mock provider.
     */
    public function callback(Request $request, string $provider): JsonResponse
    {
        $code = $request->input('code');
        // Retrieve provider stored in cache during consent
        $cachedProvider = Cache::get("oauth_mock_{$code}");

        if (! $cachedProvider || $cachedProvider !== $provider) {
            return response()->json(['message' => 'Invalid authorization code.'], 400);
        }

        Cache::forget("oauth_mock_{$code}");

        // Build a fake social user based on provider
        $socialUser = $this->createFakeUser($provider);

        try {
            $result = $this->authService->socialLogin($socialUser, $provider);
            return response()->json([
                'message' => 'Login successful via ' . $provider,
                'user' => $result['user'],
                'token' => $result['token'],
            ]);
        } catch (AuthenticationException $e) {
            return response()->json(['message' => $e->getMessage()], 403);
        }
    }

    /**
     * Create a fake social user object mimicking Socialite's user.
     */
    private function createFakeUser(string $provider): object
    {
        return new class($provider) {
            public function __construct(private string $provider) {}

            public function getId(): string
            {
                return bin2hex(random_bytes(8));
            }

            public function getName(): string
            {
                return match ($this->provider) {
                    'google' => 'Google User',
                    'apple' => 'Apple User',
                    'github' => 'GitHub User',
                };
            }

            public function getEmail(): string
            {
                return match ($this->provider) {
                    'google' => 'google.user@example.com',
                    'apple' => 'apple.user@example.com',
                    'github' => 'github.user@example.com',
                };
            }

            public function getAvatar(): string
            {
                return '';
            }
        };
    }
}