<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Services\AuthService;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Http\JsonResponse;

class LoginController extends Controller
{
    public function __construct(private AuthService $authService) {}

    public function __invoke(LoginRequest $request): JsonResponse
    {
        try {
            $result = $this->authService->login(
                $request->email,
                $request->password,
                $request->boolean('remember')
            );

            return response()->json([
                'message' => 'Login successful.',
                'user' => $result['user'],
                'token' => $result['token'],
            ]);
        } catch (AuthenticationException $e) {
            return response()->json(['message' => $e->getMessage()], 403);
        }
    }
}