<?php

namespace App\Services;

use App\Models\Order;
use App\Models\PageView;
use App\Models\User;
use App\Models\ActivityLog;
use Illuminate\Support\Facades\Gate;

class DashboardService
{
    private array $financialActivityTypes = ['order_created'];

    public function getData(User $user): array
    {
        return [
            'cards' => $this->getCards($user),
            'revenue_chart' => Gate::allows('view-revenue-chart', $user)
                ? $this->getRevenueChart(request('period', 'daily'))
                : null,
            'recent_activity' => $this->getRecentActivity($user),
            'recent_transactions' => Gate::allows('view-transactions', $user)
                ? $this->getRecentTransactions()
                : null,
            'new_users' => $this->getNewUsers(),
        ];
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
        $query = Order::where('status', 'completed');
        $dateFormat = match ($period) {
            'weekly' => '%Y-%u',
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
        if (!Gate::allows('view-revenue', $user)) {
            $query->whereNotIn('type', $this->financialActivityTypes);
        }
        return $query->get()
                     ->map(fn ($log) => [
                         'type' => $log->type,
                         'description' => $log->description,
                         'user' => $log->user ? [
                             'name' => $log->user->name,
                             'avatar' => $log->user->avatar ? asset('storage/' . $log->user->avatar) : null,
                         ] : null,
                         'created_at' => $log->created_at->toISOString(),
                     ])
                     ->toArray();
    }

    private function getRecentTransactions(): array
    {
        return Order::with('user:id,name,email', 'product:id,name')   // eager load product
            ->latest()
            ->take(5)
            ->get()
            ->map(fn ($order) => [
                'id'         => $order->id,
                'user'       => $order->user?->name ?? 'N/A',
                'user_email' => $order->user?->email,
                'user_avatar'=> $order->user?->avatar ? asset('storage/' . $order->user->avatar) : null,
                'product'    => $order->product?->name ?? 'N/A',
                'amount'     => (float) $order->amount,
                'status'     => $order->status,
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
                ->map(fn ($u) => [
                    'id'          => $u->id,
                    'name'        => $u->name,
                    'email'       => $u->email,
                    'avatar'      => $u->avatar ? asset('storage/' . $u->avatar) : null,
                    'status'      => $u->status,
                    'created_at'  => $u->created_at->toISOString(),
                    'last_active_at' => $u->last_active_at?->toISOString(),
                ])
                ->toArray();
    }
}