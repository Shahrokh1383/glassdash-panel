<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;

// Mock OAuth consent page
Route::get('/oauth/mock/{provider}', function ($provider) {
    if (! in_array($provider, ['google', 'apple', 'github'])) {
        abort(404);
    }
    $query = request()->getQueryString();
    $redirectUri = request('redirect_uri');
    // Generate a fake authorization code
    $code = bin2hex(random_bytes(16));
    // Store code temporarily (in production you'd use cache)
    cache()->put("oauth_mock_{$code}", $provider, 300);

    return view('oauth.mock_consent', [
        'provider' => ucfirst($provider),
        'code' => $code,
        'redirectUri' => $redirectUri,
        'query' => $query,
    ]);
})->name('oauth.mock');

// Mock OAuth callback (the consent form posts/redirects here)
Route::match(['get', 'post'], '/oauth/mock/{provider}/callback', function (Request $request, $provider) {
    $code = $request->input('code');
    $redirectUri = $request->input('redirect_uri');
    // Validate code exists
    if (! $code || ! cache()->has("oauth_mock_{$code}")) {
        abort(400, 'Invalid authorization code.');
    }
    // Clear the code
    cache()->forget("oauth_mock_{$code}");

    // Build redirect URL to our API with code & state (if needed)
    $separator = str_contains($redirectUri, '?') ? '&' : '?';
    $finalUrl = $redirectUri . $separator . 'code=' . $code . '&state=' . $request->input('state', '');

    return redirect()->away($finalUrl);
})->name('oauth.mock.callback');