<?php

namespace App\Http\Resources;

use App\Models\User;

class UserResource
{
    /**
     * Format a user model into a consistent array structure.
     */
    public static function formatUser(User $user): array
    {
        return [
            'id'               => $user->id,
            'name'             => $user->name,
            'email'            => $user->email,
            'phone'            => $user->phone,
            'bio'              => $user->bio,
            'avatar' => $user->avatar ? asset('storage/' . $user->avatar) : null,
            'role'             => $user->role instanceof \App\Enums\UserRole
                                    ? $user->role->value
                                    : $user->role,
            'status'           => $user->status,
            'last_active_at'   => $user->last_active_at?->toISOString(),
            'email_verified_at'=> $user->email_verified_at?->toISOString(),
            'created_at'       => $user->created_at->toISOString(),
            'updated_at'       => $user->updated_at->toISOString(),
            'deleted_at'       => $user->deleted_at?->toISOString(),
        ];
    }
}