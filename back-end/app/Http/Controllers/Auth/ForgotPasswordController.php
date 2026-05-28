<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ForgotPasswordRequest;
use App\Services\AuthService;
use Illuminate\Http\JsonResponse;

class ForgotPasswordController extends Controller
{
    public function __construct(private AuthService $authService) {}

    public function __invoke(ForgotPasswordRequest $request): JsonResponse
    {
        $resetLink = $this->authService->sendResetLink($request->email);

        return response()->json([
            'message' => 'If the email exists, a reset link has been generated.',
            'reset_link' => $resetLink, // demo only; remove in production
        ]);
    }
}