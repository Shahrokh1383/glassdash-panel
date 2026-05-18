<?php

namespace App\Services;

use App\Models\Order;
use App\Models\PageView;
use App\Models\User;
use App\Models\ActivityLog;
use Illuminate\Support\Facades\Gate;

class DashboardService
{
    /**
     * List of activity types considered "financial" – hidden from Editors & Moderators.
     */
    private array $financialActivityTypes = ['order_created'];

    /**
     * Returns dashboard data tailored to the user's role.
     */
    public function getData(User $user): array
    {
        $data = [];

        // Cards
        $data['cards'] = $this->getCards($user);

        // Revenue chart (only Administrator)
        $data['revenue_chart'] = Gate::allows('view-revenue-chart', $user)
            ? $this->getRevenueChart(request('period', 'daily'))
            : null;

        // Recent activity (financial types filtered out for non‑admin)
        $data['recent_activity'] = $this->getRecentActivity($user);

        // Recent transactions (only Administrator)
        $data['recent_transactions'] = Gate::allows('view-transactions', $user)
            ? $this->getRecentTransactions()
            : null;

        // New users
        $data['new_users'] = $this->getNewUsers();

        return $data;
    }

    private function getCards(User $user): array
    {
        $cards = [];

        if (Gate::allows('view-revenue', $user)) {
            $cards['total_revenue'] = (float) Order::where('status', 'completed')->sum('amount');
        }

        if (Gate::allows('view-active-users', $user)) {
            $cards['active_users'] = User::where('last_active_at', '>=', now()->subMinutes(5))->count();
        }

        if (Gate::allows('view-total-orders', $user)) {
            $cards['total_orders'] = Order::count();
        }

        if (Gate::allows('view-conversion-rate', $user)) {
            $registrations = User::count();
            $registerPageViews = PageView::where('page_url', 'LIKE', '%/register%')->count();
            $cards['conversion_rate'] = $registerPageViews > 0
                ? round(($registrations / $registerPageViews) * 100, 2)
                : 0;
        }

        return $cards;
    }

    private function getRevenueChart(string $period): array
    {
        // Support daily (default), weekly, monthly
        $query = Order::where('status', 'completed');

        $dateFormat = match ($period) {
            'weekly' => '%Y-%u',  // ISO week number
            'monthly' => '%Y-%m',
            default => '%Y-%m-%d',
        };

        $selectRaw = "DATE_FORMAT(created_at, '{$dateFormat}') as date, SUM(amount) as revenue";

        return $query->selectRaw($selectRaw)
                     ->groupBy('date')
                     ->orderBy('date')
                     ->get()
                     ->map(fn ($row) => [
                         'date' => $row->date,
                         'revenue' => (float) $row->revenue,
                     ])
                     ->toArray();
    }

    private function getRecentActivity(User $user): array
    {
        $query = ActivityLog::with('user:id,name,avatar')
                            ->latest('created_at')
                            ->take(5);

        // Non‑admin users cannot see financial activities
        if (!Gate::allows('view-revenue', $user)) {
            $query->whereNotIn('type', $this->financialActivityTypes);
        }

        return $query->get()
                     ->map(fn ($log) => [
                         'type' => $log->type,
                         'description' => $log->description,
                         'user' => $log->user ? [
                             'name' => $log->user->name,
                             'avatar' => $log->user->avatar,
                         ] : null,
                         'created_at' => $log->created_at->toISOString(),
                     ])
                     ->toArray();
    }

    private function getRecentTransactions(): array
    {
        return Order::with('user:id,name')
                    ->latest()
                    ->take(5)
                    ->get()
                    ->map(fn ($order) => [
                        'id' => $order->id,
                        'user' => $order->user ? $order->user->name : 'N/A',
                        'amount' => (float) $order->amount,
                        'status' => $order->status,
                        'created_at' => $order->created_at->toISOString(),
                    ])
                    ->toArray();
    }

    private function getNewUsers(): array
    {
        return User::select('id', 'name', 'email', 'avatar', 'created_at', 'last_active_at')
                   ->latest()
                   ->take(4)
                   ->get()
                   ->each(fn ($u) => $u->append('status'))  // computed status
                   ->toArray();
    }
}