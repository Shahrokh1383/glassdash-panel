<?php

namespace App\Observers;

use App\Enums\ActivityLogType;
use App\Enums\UserRole;
use App\Models\User;
use App\Services\ActivityLogService;

class UserActivityObserver
{
    public function __construct(private ActivityLogService $logger) {}

    /**
     * Handle the User "created" event.
     */
    public function created(User $user): void
    {
        $this->logger->log(
            ActivityLogType::USER_REGISTERED,
            "User \"{$user->name}\" registered.",
            $user
        );
    }

    /**
     * Handle the User "updated" event.
     */
    public function updated(User $user): void
    {
        $changes = $user->getChanges();
        $original = $user->getOriginal();

        $details = [];
        foreach ($changes as $attribute => $newValue) {
            if (in_array($attribute, ['updated_at', 'last_active_at', 'password', 'remember_token'])) {
                continue;
            }

            $oldValue = $original[$attribute] ?? null;

            if ($attribute === 'role') {
                $oldRole = $oldValue instanceof UserRole ? $oldValue->value : (string) $oldValue;
                $newRole = $newValue instanceof UserRole ? $newValue->value : (string) $newValue;
                $details[] = "role from \"{$oldRole}\" to \"{$newRole}\"";
            } else {
                $details[] = "{$attribute}";
            }
        }

        if (empty($details)) {
            return;
        }

        $description = "User \"{$user->name}\" updated " . implode(', ', $details) . '.';
        $this->logger->log(ActivityLogType::PROFILE_UPDATED, $description, $user);
    }
}