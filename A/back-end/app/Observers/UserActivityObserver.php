<?php

namespace App\Observers;

use App\Enums\ActivityLogType;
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

        // Build a list of changed fields with old → new values.
        $details = [];
        foreach ($changes as $attribute => $newValue) {
            // Skip internal attributes and timestamps
            if (in_array($attribute, ['updated_at', 'last_active_at', 'password', 'remember_token'])) {
                continue;
            }

            $oldValue = $original[$attribute] ?? null;

            if ($attribute === 'role') {
                $details[] = "role from \"{$oldValue}\" to \"{$newValue}\"";
            } else {
                // For other fields, just indicate they changed (avoid exposing sensitive data in log)
                $details[] = "{$attribute}";
            }
        }

        if (empty($details)) {
            return; // no meaningful change
        }

        $description = "User \"{$user->name}\" updated " . implode(', ', $details) . '.';
        $this->logger->log(ActivityLogType::PROFILE_UPDATED, $description, $user);
    }
}