<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Http\Requests\Users\StoreUserRequest;
use App\Http\Requests\Users\UpdateUserRequest;
use App\Services\UserService;
use App\Services\UserExportService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class UserController extends Controller
{
    public function __construct(
        private UserService $userService,
        private UserExportService $exportService
    ) {}

    /**
     * List users (paginated, searchable).
     */
    public function index(Request $request): JsonResponse
    {
        // Gate already checked by middleware 'can:view-users'
        $filters = $request->only(['search', 'per_page']);
        $users = $this->userService->listUsers($filters);

        // Transform users manually
        $data = $users->through(fn ($user) => $this->formatUser($user));

        return response()->json([
            'success' => true,
            'data' => $data,
            'meta' => [
                'current_page' => $users->currentPage(),
                'last_page'    => $users->lastPage(),
                'per_page'     => $users->perPage(),
                'total'        => $users->total(),
            ],
        ]);
    }

    /**
     * Store a new user.
     */
    public function store(StoreUserRequest $request): JsonResponse
    {
        $user = $this->userService->createUser($request->validated());

        return response()->json([
            'success' => true,
            'data'    => $this->formatUser($user),
        ], 201);
    }

    /**
     * Show a single user.
     */
    public function show(int $id): JsonResponse
    {
        $user = \App\Models\User::findOrFail($id);

        return response()->json([
            'success' => true,
            'data'    => $this->formatUser($user),
        ]);
    }

    /**
     * Update a user.
     */
    public function update(UpdateUserRequest $request, int $id): JsonResponse
    {
        $user = \App\Models\User::findOrFail($id);
        $updated = $this->userService->updateUser($user, $request->validated());

        return response()->json([
            'success' => true,
            'data'    => $this->formatUser($updated),
        ]);
    }

    /**
     * Soft delete a user.
     */
    public function destroy(int $id): JsonResponse
    {
        $user = \App\Models\User::findOrFail($id);
        $this->userService->deleteUser($user);

        return response()->json(null, 204);
    }

    /**
    * Get user statistics for the KPI cards.
    */
    public function  stats(): JsonResponse
    {
        $stats = $this->userService->getStats();

        return response()->json([
            'success' => true,
            'data'    => $stats,
        ]);
    }
    /**
     * Export users as CSV.
     */
    public function export(): StreamedResponse
    {
        return $this->exportService->downloadCsv();
    }

    /**
     * Helper to format user array consistently.
     */
    private function formatUser(User $user): array
    {
        return [
            'id'               => $user->id,
            'name'             => $user->name,
            'email'            => $user->email,
            'phone'            => $user->phone,
            'bio'              => $user->bio,
            'avatar'           => $user->avatar,
            'role'             => $user->role instanceof \App\Enums\UserRole
                                    ? $user->role->value
                                    : $user->role,
            'status'           => $user->status,
            'last_active_at'   => $user->last_active_at?->toISOString(),
            'email_verified_at'=> $user->email_verified_at?->toISOString(),
            'created_at'       => $user->created_at->toISOString(),
            'updated_at'       => $user->updated_at->toISOString(),
            // Include deleted_at only if user is trashed (for admin info)
            'deleted_at'       => $user->deleted_at?->toISOString(),
        ];
    }
}