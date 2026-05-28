<?php

namespace App\Providers;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;
use Illuminate\Support\Facades\Gate;

class AuthServiceProvider extends ServiceProvider
{
    protected $policies = [];

    public function boot(): void
    {
        // Safe role getter – returns the string value regardless of cast
        $roleOf = fn (User $u): string =>
            $u->role instanceof UserRole ? $u->role->value : (string) $u->role;

        Gate::define('view-revenue', fn (User $u) => $roleOf($u) === 'Administrator');
        Gate::define('view-transactions', fn (User $u) => $roleOf($u) === 'Administrator');
        Gate::define('view-revenue-chart', fn (User $u) => $roleOf($u) === 'Administrator');

        Gate::define('view-active-users', fn (User $u) =>
            in_array($roleOf($u), ['Administrator', 'Editor', 'Moderator']));

        Gate::define('view-total-orders', fn (User $u) =>
            in_array($roleOf($u), ['Administrator', 'Editor', 'Moderator']));

        Gate::define('view-conversion-rate', fn (User $u) =>
            in_array($roleOf($u), ['Administrator', 'Editor', 'Moderator']));

        Gate::define('view-recent-activity', fn (User $u) =>
            in_array($roleOf($u), ['Administrator', 'Editor', 'Moderator']));

        Gate::define('view-new-users', fn (User $u) =>
            in_array($roleOf($u), ['Administrator', 'Editor', 'Moderator']));

        Gate::define('view-analytics', fn (User $u) =>
            in_array($roleOf($u), ['Administrator', 'Editor', 'Moderator']));

        Gate::define('track-admin-page', fn (User $u) =>
            in_array($roleOf($u), ['Administrator', 'Editor', 'Moderator']));

        Gate::define('view-users', fn (User $u) => in_array($roleOf($u), ['Administrator', 'Moderator']));
        Gate::define('create-users', fn (User $u) => $roleOf($u) === 'Administrator');
        Gate::define('update-users', fn (User $u) => $roleOf($u) === 'Administrator');
        Gate::define('delete-users', fn (User $u) => $roleOf($u) === 'Administrator');
        Gate::define('export-users', fn (User $u) => $roleOf($u) === 'Administrator');
    }
}