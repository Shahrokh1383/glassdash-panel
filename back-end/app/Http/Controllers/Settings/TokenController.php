<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TokenController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $currentTokenId = $request->user()->currentAccessToken()->id ?? null;

        $tokens = $request->user()->tokens()
            ->select('id', 'name', 'last_used_at', 'created_at')
            ->get()
            ->map(function ($token) use ($currentTokenId) {
                $token->is_current = $token->id === $currentTokenId;
                return $token;
            });

        return response()->json(['data' => $tokens]);
    }

    public function destroy(int $id, Request $request): JsonResponse
    {
        $token = $request->user()->tokens()->findOrFail($id);

        // Prevent revoking the current token
        if ($request->user()->currentAccessToken()->id === $token->id) {
            return response()->json([
                'message' => 'You cannot revoke your current session token.',
            ], 403);
        }

        $token->delete();

        return response()->json(['message' => 'Token revoked successfully.']);
    }
}