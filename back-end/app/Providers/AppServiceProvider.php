<?php

namespace App\Providers;

use App\Models\Order;
use App\Models\User;
use App\Observers\OrderActivityObserver;
use App\Observers\UserActivityObserver;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // You may bind ActivityLogService here if you prefer
    }

    public function boot(): void
    {
        User::observe(UserActivityObserver::class);
        Order::observe(OrderActivityObserver::class);
    }
}