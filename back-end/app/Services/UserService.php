<?php

namespace App\Services;

use App\Models\User;
use App\Enums\UserRole;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Hash;

class UserService
{
    /**
     * List users with search and pagination.
     */
    public function listUsers(array $filters): LengthAwarePaginator
    {
        $query = User::query();

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        // Default ordering by latest
        $query->latest();

        $perPage = min((int) ($filters['per_page'] ?? 15), 100); // cap at 100

        return $query->paginate($perPage);
    }

    /**
     * Create a new user.
     */
    public function createUser(array $data): User
    {
        $data['password'] = Hash::make($data['password']);
        $data['email_verified_at'] = now();
        // If role not provided, default to User
        if (empty($data['role'])) {
            $data['role'] = UserRole::User;
        }

        return User::create($data);
    }

    /**
     * Update an existing user.
     */
    public function updateUser(User $user, array $data): User
    {
        if (isset($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        }

        $user->update($data);

        return $user->fresh();
    }

    /**
     * Soft delete a user.
     */
    public function deleteUser(User $user): void
    {
        $user->delete();
    }

    /**
     * Generate data for CSV export.
     */
    public function exportUsers(): \Generator
    {
        yield ['ID', 'Name', 'Email', 'Phone', 'Bio', 'Role', 'Status', 'Last Active At', 'Created At', 'Updated At'];

        foreach (User::withTrashed()->cursor() as $user) {
            yield [
                $user->id,
                $user->name,
                $user->email,
                $user->phone ?? '',
                $user->bio ?? '',
                $user->role instanceof \App\Enums\UserRole ? $user->role->value : $user->role,
                $user->status,
                $user->last_active_at?->toISOString() ?? '',
                $user->created_at->toISOString(),
                $user->updated_at->toISOString(),
            ];
        }
    }

    /**
    * Return user statistics for the dashboard cards.
    */
    public function getStats(): array
    {
        $now = now();

        return [
            'total_users'   => User::count(),
            'active_now'    => User::where('last_active_at', '>=', (clone $now)->subMinutes(5))->count(),
            'new_today'     => User::whereDate('created_at', $now->toDateString())->count(),
            'premium_users' => User::where('role', UserRole::Administrator)->count(),
        ];
    }
}