<!DOCTYPE html>
<html>
<head>
    <title>Authorize {{ $provider }}</title>
    <style>
        body { font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; }
        .box { text-align: center; padding: 2rem; border: 1px solid #ccc; border-radius: 8px; }
        button { padding: 0.5rem 2rem; font-size: 1rem; cursor: pointer; }
    </style>
</head>
<body>
    <div class="box">
        <h2>{{ $provider }} Mock Authorization</h2>
        <p>This is a simulated consent screen.</p>
        <p>Click "Authorize" to continue.</p>
        <form method="GET" action="{{ route('oauth.mock.callback', ['provider' => $provider]) }}">
            <input type="hidden" name="code" value="{{ $code }}">
            <input type="hidden" name="redirect_uri" value="{{ $redirectUri }}">
            <input type="hidden" name="state" value="{{ request('state') }}">
            <button type="submit">Authorize</button>
        </form>
    </div>
</body>
</html>