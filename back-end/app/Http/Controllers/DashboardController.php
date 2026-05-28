<?php

namespace App\Http\Controllers;

use App\Services\DashboardService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __construct(private DashboardService $dashboardService) {}

    public function index(Request $request): JsonResponse
    {
        $data = $this->dashboardService->getData($request->user());

        return response()->json([
            'success' => true,
            'data' => $data,
        ]);
    }
}