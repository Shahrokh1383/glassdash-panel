<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\{
    RegisterController,
    LoginController,
    ForgotPasswordController,
    ResetPasswordController,
    SocialAuthController,
};
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\AnalyticsController;

// Public auth routes
Route::post('/auth/register', RegisterController::class);
Route::post('/auth/login', LoginController::class);
Route::post('/auth/forgot-password', ForgotPasswordController::class);
Route::post('/auth/reset-password', ResetPasswordController::class);
Route::get('/auth/{provider}/redirect', [SocialAuthController::class, 'redirect']);
Route::get('/auth/{provider}/callback', [SocialAuthController::class, 'callback']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::post('/auth/logout', \App\Http\Controllers\Auth\LogoutController::class);

    // Analytics – accessible by Administrator, Editor, Moderator
    Route::prefix('analytics')->middleware('can:view-analytics')->group(function () {
        Route::get('/overview', [AnalyticsController::class, 'overview']);
        Route::get('/traffic', [AnalyticsController::class, 'traffic']);
        Route::get('/top-pages', [AnalyticsController::class, 'topPages']);
        Route::get('/devices', [AnalyticsController::class, 'devices']);
        Route::get('/browsers', [AnalyticsController::class, 'browsers']);
        Route::get('/countries', [AnalyticsController::class, 'countries']);
        // Admin page tracking (for analytics & activity log)
        Route::post('/track/admin-page', \App\Http\Controllers\Tracking\AdminPageViewController::class)
            ->middleware('can:track-admin-page');
    });
});