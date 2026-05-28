<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\{
    RegisterController,
    LoginController,
    VerifyTwoFactorController,
    ForgotPasswordController,
    ResetPasswordController,
    SocialAuthController,
};
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\Settings\ProfileController;
use App\Http\Controllers\Settings\SecurityController;
use App\Http\Controllers\Settings\TokenController;


// Public auth routes
Route::post('/auth/register', RegisterController::class);
Route::post('/auth/login', LoginController::class);
Route::post('/auth/verify-2fa', VerifyTwoFactorController::class)
    ->middleware(['auth:sanctum', 'abilities:2fa-pending']);
Route::post('/auth/forgot-password', ForgotPasswordController::class);
Route::post('/auth/reset-password', ResetPasswordController::class);
Route::get('/auth/{provider}/redirect', [SocialAuthController::class, 'redirect']);
Route::get('/auth/{provider}/callback', [SocialAuthController::class, 'callback']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::post('/auth/logout', \App\Http\Controllers\Auth\LogoutController::class);

    // Admin page tracking (placed here, not inside analytics prefix)
    Route::post('/track/admin-page', \App\Http\Controllers\Tracking\AdminPageViewController::class)
        ->middleware('can:track-admin-page');

    // Analytics
    Route::prefix('analytics')->middleware('can:view-analytics')->group(function () {
        Route::get('/overview', [AnalyticsController::class, 'overview']);
        Route::get('/traffic', [AnalyticsController::class, 'traffic']);
        Route::get('/top-pages', [AnalyticsController::class, 'topPages']);
        Route::get('/devices', [AnalyticsController::class, 'devices']);
        Route::get('/browsers', [AnalyticsController::class, 'browsers']);
        Route::get('/countries', [AnalyticsController::class, 'countries']);
    });

    // Users
    Route::prefix('users')->group(function () {
        Route::get('/', [UserController::class, 'index'])->middleware('can:view-users');
        Route::post('/', [UserController::class, 'store'])->middleware('can:create-users');
        Route::get('/stats', [UserController::class, 'stats'])->middleware('can:view-users');
        Route::get('/export', [UserController::class, 'export'])->middleware('can:export-users');
        Route::get('/{id}', [UserController::class, 'show'])->middleware('can:view-users');
        Route::put('/{id}', [UserController::class, 'update'])->middleware('can:update-users');
        Route::delete('/{id}', [UserController::class, 'destroy'])->middleware('can:delete-users');
    });

    // Settings
    Route::prefix('settings')->group(function () {
        // Profile
        Route::get('/profile', [ProfileController::class, 'profile']);
        Route::put('/profile', [ProfileController::class, 'update']);
        Route::post('/avatar', [ProfileController::class, 'uploadAvatar']);
        Route::delete('/avatar', [ProfileController::class, 'deleteAvatar']);
    
        // Security
        Route::post('/change-password', [SecurityController::class, 'changePassword']);
        Route::post('/2fa/enable', [SecurityController::class, 'enableTwoFactor']);
        Route::post('/2fa/confirm', [SecurityController::class, 'confirmTwoFactor']);
        Route::post('/2fa/disable', [SecurityController::class, 'disableTwoFactor']);
    
        // Sessions (tokens)
        Route::get('/tokens', [TokenController::class, 'index']);
        Route::delete('/tokens/{id}', [TokenController::class, 'destroy']);
    });
});