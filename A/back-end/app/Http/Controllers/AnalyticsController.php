<?php

namespace App\Http\Controllers;

use App\Http\Requests\Analytics\AnalyticsFilterRequest;
use App\Services\AnalyticsService;
use Illuminate\Http\JsonResponse;

class AnalyticsController extends Controller
{
    public function __construct(private AnalyticsService $analyticsService) {}

    public function overview(AnalyticsFilterRequest $request): JsonResponse
    {
        $data = $this->analyticsService->getOverview($request->getRange());
        return response()->json(['success' => true, 'data' => $data]);
    }

    public function traffic(AnalyticsFilterRequest $request): JsonResponse
    {
        $data = $this->analyticsService->getTraffic($request->getRange());
        return response()->json(['success' => true, 'data' => $data]);
    }

    public function topPages(AnalyticsFilterRequest $request): JsonResponse
    {
        $data = $this->analyticsService->getTopPages($request->getRange());
        return response()->json(['success' => true, 'data' => $data]);
    }

    public function devices(AnalyticsFilterRequest $request): JsonResponse
    {
        $data = $this->analyticsService->getDevices($request->getRange());
        return response()->json(['success' => true, 'data' => $data]);
    }

    public function browsers(AnalyticsFilterRequest $request): JsonResponse
    {
        $data = $this->analyticsService->getBrowsers($request->getRange());
        return response()->json(['success' => true, 'data' => $data]);
    }

    public function countries(AnalyticsFilterRequest $request): JsonResponse
    {
        $data = $this->analyticsService->getCountries($request->getRange());
        return response()->json(['success' => true, 'data' => $data]);
    }
}