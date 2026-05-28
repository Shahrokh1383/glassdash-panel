<?php

namespace App\Services;

use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Support\Carbon;

class ActivityLogService
{
    /**
     * Log a generic activity.
     */
    public function log(string $type, string $description, ?User $user = null, ?Carbon $timestamp = null): ActivityLog
    {
        return ActivityLog::create([
            'user_id'     => $user?->id,
            'type'        => $type,
            'description' => $description,
            'created_at'  => $timestamp ?? now(),
        ]);
    }

    /**
     * Log an authentication-related event (login, logout, password reset, etc.).
     */
    public function logAuth(User $user, string $type, string $description): ActivityLog
    {
        return $this->log($type, $description, $user);
    }
}