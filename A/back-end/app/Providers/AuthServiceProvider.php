<?php

namespace App\Providers;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;
use Illuminate\Support\Facades\Gate;

class AuthServiceProvider extends ServiceProvider
{
    protected $policies = [
        // Register model policies here if needed
    ];

    public function boot(): void
    {
        // Dashboard widgets
        Gate::define('view-revenue', fn (User $u) => $u->role === UserRole::Administrator);
        Gate::define('view-transactions', fn (User $u) => $u->role === UserRole::Administrator);
        Gate::define('view-active-users', fn (User $u) => in_array($u->role, [
            UserRole::Administrator, UserRole::Editor, UserRole::Moderator
        ]));
        Gate::define('view-total-orders', fn (User $u) => in_array($u->role, [
            UserRole::Administrator, UserRole::Editor, UserRole::Moderator
        ]));
        Gate::define('view-conversion-rate', fn (User $u) => in_array($u->role, [
            UserRole::Administrator, UserRole::Editor, UserRole::Moderator
        ]));
        Gate::define('view-revenue-chart', fn (User $u) => $u->role === UserRole::Administrator);
        Gate::define('view-recent-activity', fn (User $u) => in_array($u->role, [
            UserRole::Administrator, UserRole::Editor, UserRole::Moderator
        ]));
        Gate::define('view-new-users', fn (User $u) => in_array($u->role, [
            UserRole::Administrator, UserRole::Editor, UserRole::Moderator
        ]));
    }
}