<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ResetPasswordRequest;
use App\Services\AuthService;
use Illuminate\Http\JsonResponse;

class ResetPasswordController extends Controller
{
    public function __construct(private AuthService $authService) {}

    public function __invoke(ResetPasswordRequest $request): JsonResponse
    {
        try {
            $message = $this->authService->resetPassword(
                $request->email,
                $request->token,
                $request->password
            );

            return response()->json(['message' => $message]);
        } catch (\RuntimeException $e) {
            return response()->json(['message' => $e->getMessage()], 400);
        }
    }
}