<?php

namespace App\Services;

use App\Models\PageView;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class AnalyticsService
{
    /**
     * Parse a range string (e.g., '30d') into [start, end] Carbon instances.
     */
    private function parseRange(string $range): array
    {
        $now = now();
        $start = match ($range) {
            '7d' => $now->copy()->subDays(7)->startOfDay(),
            '90d' => $now->copy()->subDays(90)->startOfDay(),
            default => $now->copy()->subDays(30)->startOfDay(),
        };
        return [$start, $now->endOfDay()];
    }

    /**
     * Get overall analytics metrics.
     */
    public function getOverview(string $range): array
    {
        return Cache::remember("analytics:overview:{$range}", 600, function () use ($range) {
            [$start, $end] = $this->parseRange($range);

            $pageViews = PageView::whereBetween('visited_at', [$start, $end])->count();
            $uniqueVisitors = PageView::whereBetween('visited_at', [$start, $end])
                ->distinct('session_id')
                ->count('session_id');

            // Bounce Rate
            $sessions = PageView::whereBetween('visited_at', [$start, $end])
                ->select('session_id', DB::raw('count(*) as views'))
                ->groupBy('session_id')
                ->get();
            $totalSessions = $sessions->count();
            $bounced = $sessions->where('views', 1)->count();
            $bounceRate = $totalSessions > 0 ? round(($bounced / $totalSessions) * 100, 2) : 0;

            // Average Session Duration
            $durations = PageView::whereBetween('visited_at', [$start, $end])
                ->select('session_id',
                    DB::raw('TIMESTAMPDIFF(SECOND, MIN(visited_at), MAX(visited_at)) as duration'))
                ->groupBy('session_id')
                ->having('duration', '>', 0)
                ->get();
            $avgSession = $durations->avg('duration') ?? 0; // seconds

            return [
                'page_views' => $pageViews,
                'unique_visitors' => $uniqueVisitors,
                'bounce_rate' => $bounceRate,
                'avg_session_duration' => (int) $avgSession,
            ];
        });
    }

    /**
     * Traffic chart: daily page views and unique visitors.
     */
    public function getTraffic(string $range): array
    {
        return Cache::remember("analytics:traffic:{$range}", 600, function () use ($range) {
            [$start, $end] = $this->parseRange($range);

            $data = PageView::whereBetween('visited_at', [$start, $end])
                ->select(
                    DB::raw('DATE(visited_at) as date'),
                    DB::raw('count(*) as page_views'),
                    DB::raw('count(distinct session_id) as visitors')
                )
                ->groupBy('date')
                ->orderBy('date')
                ->get();

            return $data->map(fn($item) => [
                'date' => $item->date,
                'page_views' => (int) $item->page_views,
                'visitors' => (int) $item->visitors,
            ])->toArray();
        });
    }

    /**
     * Top pages by view count.
     */
    public function getTopPages(string $range, int $limit = 10): array
    {
        return Cache::remember("analytics:top_pages:{$range}:{$limit}", 600, function () use ($range, $limit) {
            [$start, $end] = $this->parseRange($range);

            $pages = PageView::whereBetween('visited_at', [$start, $end])
                ->select('page_url', DB::raw('count(*) as views'))
                ->groupBy('page_url')
                ->orderByDesc('views')
                ->limit($limit)
                ->get();

            return $pages->map(fn($page) => [
                'page_url' => $page->page_url,
                'count' => (int) $page->views,
            ])->toArray();
        });
    }

    /**
     * Device breakdown with percentages.
     */
    public function getDevices(string $range): array
    {
        return Cache::remember("analytics:devices:{$range}", 600, function () use ($range) {
            [$start, $end] = $this->parseRange($range);

            $total = PageView::whereBetween('visited_at', [$start, $end])->count();
            if ($total === 0) return [];

            $devices = PageView::whereBetween('visited_at', [$start, $end])
                ->select('device', DB::raw('count(*) as count'))
                ->groupBy('device')
                ->orderByDesc('count')
                ->get();

            return $devices->map(fn($item) => [
                'device' => $item->device ?? 'Unknown',
                'count' => (int) $item->count,
                'percentage' => round(($item->count / $total) * 100, 2),
            ])->toArray();
        });
    }

    /**
     * Browser breakdown with percentages.
     */
    public function getBrowsers(string $range): array
    {
        return Cache::remember("analytics:browsers:{$range}", 600, function () use ($range) {
            [$start, $end] = $this->parseRange($range);

            $total = PageView::whereBetween('visited_at', [$start, $end])->count();
            if ($total === 0) return [];

            $browsers = PageView::whereBetween('visited_at', [$start, $end])
                ->select('browser', DB::raw('count(*) as count'))
                ->groupBy('browser')
                ->orderByDesc('count')
                ->get();

            return $browsers->map(fn($item) => [
                'browser' => $item->browser ?? 'Unknown',
                'count' => (int) $item->count,
                'percentage' => round(($item->count / $total) * 100, 2),
            ])->toArray();
        });
    }

    /**
     * Country breakdown with percentages.
     */
    public function getCountries(string $range): array
    {
        return Cache::remember("analytics:countries:{$range}", 600, function () use ($range) {
            [$start, $end] = $this->parseRange($range);

            $total = PageView::whereBetween('visited_at', [$start, $end])->count();
            if ($total === 0) return [];

            $countries = PageView::whereBetween('visited_at', [$start, $end])
                ->select('country', DB::raw('count(*) as count'))
                ->groupBy('country')
                ->orderByDesc('count')
                ->get();

            return $countries->map(fn($item) => [
                'country' => $item->country ?? 'Unknown',
                'count' => (int) $item->count,
                'percentage' => round(($item->count / $total) * 100, 2),
            ])->toArray();
        });
    }
}