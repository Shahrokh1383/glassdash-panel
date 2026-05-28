<?php

namespace App\Http\Controllers\Tracking;

use App\Enums\ActivityLogType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tracking\AdminPageViewRequest;
use App\Models\PageView;
use App\Services\ActivityLogService;

class AdminPageViewController extends Controller
{
    public function __construct(private ActivityLogService $activityLogService) {}

    /**
     * Record an admin panel page view for analytics and activity log.
     */
    public function __invoke(AdminPageViewRequest $request): \Illuminate\Http\Response
    {
        $user = $request->user();
        $data = $request->validated();

        // 1. Insert into page_views for Analytics
        PageView::create([
            'page_url'   => $data['page_url'],
            'session_id' => $data['session_id'],
            'user_id'    => $user->id,
            'device'     => $data['device'] ?? null,
            'browser'    => $data['browser'] ?? null,
            'country'    => $data['country'] ?? null,
            'visited_at' => now(),
        ]);

        // 2. Log activity for Dashboard recent activity
        $this->activityLogService->log(
            type: ActivityLogType::ADMIN_PAGE_VISITED,
            description: "Admin visited {$data['page_url']}",
            user: $user
        );

        return response()->noContent();
    }
}