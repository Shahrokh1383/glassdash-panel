<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\VerifyTwoFactorRequest;
use App\Services\AuthService;
use Illuminate\Http\JsonResponse;

class VerifyTwoFactorController extends Controller
{
    public function __construct(private AuthService $authService) {}

    public function __invoke(VerifyTwoFactorRequest $request): JsonResponse
    {
        $user = $request->user(); // authenticated via the pending token
        $code = $request->code;
        $remember = $request->boolean('remember');

        try {
            $result = $this->authService->verifyTwoFactor($user, $code, $remember);
        } catch (\Illuminate\Auth\AuthenticationException $e) {
            return response()->json(['message' => $e->getMessage()], 403);
        }

        return response()->json([
            'message' => 'Two-factor authentication successful.',
            'user'    => $result['user'],
            'token'   => $result['token'],
        ]);
    }
}