---

## Authentication Module Documentation

### Overview

The authentication module handles user registration, login (credentials + social + 2FA), password reset, logout, and role‑based access control for a Laravel‑powered admin panel with a React frontend. The system uses Laravel Sanctum for token‑based API authentication, implements a full two‑factor authentication (TOTP with recovery codes), and includes a mock OAuth flow for social login (Google, Apple, GitHub). All admin routes are protected by both Sanctum middleware and Laravel Gates defined per user role.

**Key technologies:**
- **Backend:** Laravel 11, Sanctum, Gates, custom `AuthService` and `TwoFactorService`, enums for roles and activity logs.
- **Frontend:** React (with React Router v6), Axios, Context API for auth state, Toast notifications.
- **Storage:** MySQL, with `personal_access_tokens` for Sanctum.

---

### Business Rules

1. **Role Hierarchy & Access**
   - Four roles: `Administrator`, `Editor`, `Moderator`, `User` (case‑sensitive, stored as strings in DB, cast to `UserRole` enum).
   - **Only** users with an admin role (`Administrator`, `Editor`, `Moderator`) are allowed to log in and access the admin panel. The `User` role is intentionally blocked at login.
   - New registrations are automatically assigned the `User` role. They cannot access the panel until an admin manually upgrades their role via the user management interface.
   - Social login users also receive the `User` role upon first creation and are blocked. Only existing admin‑role users can successfully log in via social providers.

2. **Two‑Factor Authentication (2FA)**
   - Users can **enable 2FA** from the Security Settings page. This generates a QR code and a plain‑text secret for manual entry in an authenticator app (Google Authenticator, Authy, etc.).
   - After scanning the QR code, the user must confirm the setup by entering a 6‑digit TOTP code. Upon successful confirmation, a set of **8 recovery codes** (10‑character each) is generated and displayed **only once**. The user is expected to save them immediately.
   - **Recovery codes** can be used in two scenarios:
     - **To disable 2FA** from the Security Settings page if the user loses access to their authenticator app (the backend tries TOTP first, then falls back to recovery code verification).
     - **To complete the login challenge** when 2FA is enabled; the user can enter any valid recovery code instead of a TOTP code.
   - Recovery codes are stored as hashed values in the database; the plain‑text codes are never retained after the initial display.

3. **Login**
   - Requires `email`, `password`, and optional `remember` flag.
   - If credentials are valid but role is `User`, login is denied with a 403 error and an activity log is recorded (`USER_LOGIN_FAILED`).
   - On successful admin login **without 2FA**, a Sanctum token is issued. If `remember` is true, token expires in 30 days; otherwise, it never expires (standard Sanctum).
   - If the user has 2FA enabled, the backend does **not** issue a full token immediately. Instead, it returns a **pending token** (with limited ability `2fa-pending` and a 5‑minute lifetime) and a `requires_2fa: true` flag. The frontend then shows a challenge screen. The user must submit a valid 6‑digit TOTP code **or** a recovery code to a dedicated verification endpoint. Upon success, the pending token is revoked and a final, fully‑privileged Sanctum token is issued.
   - `last_active_at` is updated on every successful login.

4. **Registration**
   - Open to anyone. Requires `name`, `email`, `password` (min 8 chars, must contain at least one letter and one number, confirmed), and acceptance of terms (`accepted_terms`).
   - On success, the API returns a user object and token, but **the frontend deliberately discards the token** for new users because they have role `User`. Instead, it shows a message: "Your account has been created. Please wait for admin approval before logging in."
   - Email is auto‑verified (`email_verified_at = now()`) as no real email service is configured (practice project).

5. **Logout**
   - Deletes the current access token via `currentAccessToken()->delete()`.
   - An activity log entry is created.

6. **Password Reset**
   - **Forgot Password:** Accepts email. Always returns a generic message ("If that email exists...") plus a demo reset link (for testing). In production, the link would be emailed.
   - **Reset Password:** Requires `token`, `email`, `new password` (confirmed). Uses Laravel’s built‑in password broker. After reset, an activity log is recorded.

7. **Social Login**
   - Supported providers: `google`, `apple`, `github` (all mock).
   - **Redirect:** Frontend clicks a social button → API returns a `redirect_url` pointing to a mock consent page (`/oauth/mock/{provider}`). The user authorizes there.
   - **Callback:** After consent, the mock provider redirects the browser to the API callback (`/api/auth/{provider}/callback`). The API returns JSON with user data and token.
   - **Note:** The frontend’s `SocialCallbackPage` is not used; the API response is displayed as raw JSON directly in the browser. This is a known demo limitation.

8. **Activity Logging**
   - All significant auth events (login success/fail, logout, password reset request/complete) are logged via `ActivityLogService`, using the `ActivityLogType` enum.
   - Registration is logged automatically by the `UserObserver::created` event.

---

### Backend

#### Directory Structure (auth‑related files)
```
app/
  Enums/
    ActivityLogType.php
    UserRole.php
  Http/
    Controllers/Auth/
      ForgotPasswordController.php
      LoginController.php
      LogoutController.php
      RegisterController.php
      ResetPasswordController.php
      SocialAuthController.php
      VerifyTwoFactorController.php       (NEW – handles the 2FA challenge)
    Requests/Auth/
      ForgotPasswordRequest.php
      LoginRequest.php
      RegisterRequest.php
      ResetPasswordRequest.php
      VerifyTwoFactorRequest.php          (NEW – validates 2FA code input)
  Models/
    User.php
  Providers/
    AuthServiceProvider.php
  Services/
    AuthService.php                       (UPDATED – now returns pending token for 2FA)
    TwoFactorService.php                  (already existed; used for recovery code verification)
database/
  migrations/
    0001_01_01_000000_create_users_table.php
    2026_05_17_005226_create_personal_access_tokens_table.php
  factories/
    UserFactory.php
  seeders/
    DatabaseSeeder.php
    UserSeeder.php
routes/
  api.php                                 (UPDATED – added verify-2fa route)
  web.php
resources/views/oauth/
  mock_consent.blade.php
```

#### Important Implementation Details

**User Model**
- Uses `HasApiTokens`, `SoftDeletes`.
- Casts: `role` to `UserRole` enum, `password` to `hashed`, `email_verified_at` and `last_active_at` to datetime.
- Computed `status` attribute: `online` if `last_active_at` within 5 minutes, else `offline`.
- Contains 2FA‑related attributes: `two_factor_secret` (encrypted), `two_factor_recovery_codes` (encrypted), `two_factor_confirmed_at` (datetime).

**AuthServiceProvider (Gates)**
- Defines all permission gates using the role string. A safe helper extracts the string value regardless of whether the `role` attribute is cast.
- Key gates: `view-revenue`, `view-transactions`, `view-users`, `create-users`, `update-users`, `delete-users`, `export-users`, `view-analytics`, `track-admin-page`, etc.
- Only `Administrator` can create/update/delete users. `Administrator` and `Moderator` can view the user list.

**Controllers**
- Single‑action invocable controllers for clean routing.
- `ForgotPasswordController`: returns `reset_link` for demo, despite the method’s generic message.
- `LoginController`: catches `AuthenticationException` and returns 403 JSON response. Now returns `requires_2fa` and `pending_token` when 2FA is enabled.
- `VerifyTwoFactorController` (new): receives the TOTP or recovery code along with the pending token (via `auth:sanctum` + `abilities:2fa-pending` middleware). Delegates to `AuthService::verifyTwoFactor`. On success, returns the final token.
- `SocialAuthController`:
  - `redirect`: checks allowed providers, builds URL to mock consent page, stores `state`.
  - `callback`: validates `code` and provider from cache, creates a fake social user object (mimics Laravel Socialite), delegates to `AuthService::socialLogin`.
- `ResetPasswordController`: catches `RuntimeException` (from password broker) and returns 400.
- `SecurityController`: the `disableTwoFactor` method now attempts recovery code verification if the TOTP verification fails.

**Middleware & Routes**
- API routes defined in `routes/api.php`:
  - Public: `POST /auth/register`, `POST /auth/login`, `POST /auth/forgot-password`, `POST /auth/reset-password`, `GET /auth/{provider}/redirect`, `GET /auth/{provider}/callback`.
  - Public but requires a pending token: `POST /auth/verify-2fa` (middleware: `auth:sanctum` + `abilities:2fa-pending`).
  - Protected (auth:sanctum): `POST /auth/logout`, dashboard, analytics, user CRUD, settings (including 2FA enable/confirm/disable).
- Web routes (`routes/web.php`) contain the mock OAuth consent flow.

**Two‑Factor Login Flow (Backend)**
- `AuthService::login` now checks `$user->two_factor_confirmed_at`. If set, it creates a **pending token** (`2fa_pending`, ability `2fa-pending`, expires in 5 minutes) and returns `requires_2fa: true` with the plain‑text pending token. No full token is issued at this stage.
- `AuthService::verifyTwoFactor` uses the `TwoFactorService` to verify the provided code. It first attempts TOTP verification (`TwoFactorService::verify`). If that fails, it falls back to recovery code verification (`TwoFactorService::verifyRecoveryCode`). If either succeeds, the current (pending) token is revoked and a full Sanctum token (with ability `*` and optional `remember` expiration) is issued.
- The `/auth/verify-2fa` route is protected by the `abilities:2fa-pending` middleware, ensuring only pending tokens can access it.

**Disabling 2FA with Recovery Codes**
- In `SecurityController::disableTwoFactor`, after standard TOTP verification fails, the controller calls `TwoFactorService::verifyRecoveryCode`. If valid, 2FA is disabled. This works in tandem with the relaxed request validation (`min:6,max:255` in `DisableTwoFactorRequest`).

**Token Handling**
- Sanctum uses `personal_access_tokens` table. Token abilities default to `['*']` for full tokens. The pending token is created with ability `['2fa-pending']`. Expiration is set only when `remember` is true (30 days) for full tokens; pending tokens always expire in 5 minutes.
- No token refresh mechanism; expired tokens will cause 401 responses.

---

### Frontend

#### Directory Structure (auth‑related files)
```
src/
  components/
    auth/
      AuthCard.jsx
      AuthLayout.jsx
      PasswordInput.jsx
      PasswordStrengthMeter.jsx
      ProtectedRoute.jsx
      RequireRole.jsx
      SocialLoginButtons.jsx
      ThemeToggle.jsx
      TwoFactorChallenge.jsx        (NEW – renders the 2FA code input)
  context/auth/
    AuthContext.jsx
  hooks/auth/
    useAuth.js
    useDocumentTitle.js
    usePasswordStrength.js
  pages/auth/
    ForgotPasswordPage.jsx
    LoginPage.jsx                   (UPDATED – now handles two‑step login)
    RegisterPage.jsx
    ResetPasswordPage.jsx
    SocialCallbackPage.jsx
  routes/
    AppRoutes.jsx
  services/
    api.js
    auth/
      authService.js                (UPDATED – added verify2FA method)
  utils/
    roles.js
    validation.js
```

#### Key Frontend Behaviors

**AuthContext** (`context/auth/AuthContext.jsx`)
- Provides global state: `user`, `loading`, and methods: `login`, `register`, `logout`, `forgotPassword`, `resetPassword`, `handleSocialCallback`, and the new `finalizeLogin`.
- `login` now **returns the raw API response** instead of auto‑navigating. The caller (LoginPage) inspects the response for `requires_2fa` and proceeds accordingly.
- `finalizeLogin(token, user)` stores the token and user in `localStorage`, sets the user state, navigates to `/dashboard`, and shows a success toast. It is called after a successful 2FA verification (or after a non‑2FA login where the caller already has the token).
- `register`: checks if returned user role is `User`; if so, does NOT store token or navigate, shows approval message and redirects to `/login`.
- `handleSocialCallback`: same admin check; but currently this function is never called in the normal flow (see note on `SocialCallbackPage`).

**LoginPage** (`pages/auth/LoginPage.jsx`)
- Now implements a two‑step flow using a `step` state (`"credentials"` or `"2fa"`).
- On credential submission, it calls `AuthContext.login`. If the response contains `requires_2fa: true`, it stores the `pending_token` in memory and switches to the `TwoFactorChallenge` component.
- The user enters a TOTP or recovery code into `TwoFactorChallenge`. On submit, `authService.verify2FA` is called with the pending token in the `Authorization` header. If successful, `AuthContext.finalizeLogin` is called with the final token and user.
- If 2FA is not required (no 2FA enabled), `finalizeLogin` is called directly with the returned token and user.

**TwoFactorChallenge** (`components/auth/TwoFactorChallenge.jsx`)
- Simple form with a single input (placeholder: “6‑digit code or recovery code”) and a “Verify” button.
- Accepts an `error` prop to display server‑side validation messages.

**authService** (`services/auth/authService.js`)
- New method `verify2FA(pendingToken, code, remember)`. It sends a POST request to `/auth/verify-2fa` with the code and remember flag, manually setting the `Authorization` header to `Bearer {pendingToken}`. This avoids interfering with the global Axios interceptor (which still attaches the main token if present).

**ProtectedRoute** (`components/auth/ProtectedRoute.jsx`)
- Unchanged; checks if user is authenticated and optionally checks roles.

**SocialLoginButtons** (`components/auth/SocialLoginButtons.jsx`)
- Unchanged.

**SocialCallbackPage** (`pages/auth/SocialCallbackPage.jsx`)
- Unchanged (still not used in the current flow).

**Forgot/Reset Flow**
- Unchanged.

**Password Strength & Validation**
- Unchanged.

**Toast Notifications**
- Unchanged.

**API Service** (`services/api.js`)
- Unchanged (no 401 interceptor still).

---

### API Contract

#### Base URL: `/api`

##### 1. Register
```
POST /auth/register
```
**Request Body:**
```json
{
  "name": "string",
  "email": "email",
  "password": "string (min:8, at least one letter and one number)",
  "password_confirmation": "string",
  "accepted_terms": true
}
```
**Response (201):**
```json
{
  "message": "Registration successful.",
  "user": { ... },
  "token": "string"
}
```
**Note:** Frontend discards token if `user.role === "User"`.

##### 2. Login
```
POST /auth/login
```
**Request Body:**
```json
{
  "email": "email",
  "password": "string",
  "remember": false
}
```
**Success (200) – Without 2FA:**
```json
{
  "message": "Login successful.",
  "user": { ... },
  "token": "string",
  "requires_2fa": false
}
```
**Success (200) – With 2FA Enabled:**
```json
{
  "message": "Two-factor authentication required.",
  "user": {
    "id": 1,
    "name": "Admin",
    "email": "admin@example.com",
    "role": "Administrator"
    // ... other public, non‑sensitive fields
  },
  "token": "pending_token_plain_text",
  "requires_2fa": true
}
```
**Error (403):**
```json
{
  "message": "Invalid credentials." or "Admin only. Users are not allowed."
}
```

##### 3. Verify Two‑Factor Authentication
```
POST /auth/verify-2fa
Authorization: Bearer {pending_token}
```
**Request Body:**
```json
{
  "code": "123456",          // 6‑digit TOTP code or 10‑character recovery code
  "remember": false
}
```
**Success (200):**
```json
{
  "message": "Two-factor authentication successful.",
  "user": { ... full user object ... },
  "token": "final_sanctum_token"
}
```
**Error (403):**
```json
{
  "message": "Invalid two-factor authentication code."
}
```
**Note:** The pending token must have been obtained from a successful login request and must not be expired (5‑minute lifetime). If expired, the login process must be restarted.

##### 4. Logout (protected)
```
POST /auth/logout
Authorization: Bearer {token}
```
**Response (200):**
```json
{
  "message": "Logged out successfully."
}
```

##### 5. Forgot Password
```
POST /auth/forgot-password
```
**Request Body:**
```json
{
  "email": "email"
}
```
**Response (200):**
```json
{
  "message": "If the email exists, a reset link has been generated.",
  "reset_link": "http://.../api/auth/reset-password?token=...&email=..."
}
```
**Note:** `reset_link` is for demo purposes only.

##### 6. Reset Password
```
POST /auth/reset-password
```
**Request Body:**
```json
{
  "token": "string",
  "email": "email",
  "password": "string (min:8, at least one letter and one number)",
  "password_confirmation": "string"
}
```
**Response (200):**
```json
{
  "message": "Password has been reset successfully."
}
```

##### 7. Social Login Redirect
```
GET /auth/{provider}/redirect
```
**Provider:** `google`, `apple`, `github`
**Response (200):**
```json
{
  "redirect_url": "http://.../oauth/mock/{provider}?redirect_uri=...&state=..."
}
```

##### 8. Social Login Callback
```
GET /auth/{provider}/callback?code={code}&state={state}
```
**Response (200):**
```json
{
  "message": "Login successful via {provider}",
  "user": { ... },
  "token": "string"
}
```
**Error (403):**
```json
{
  "message": "Social users with role User cannot access admin panel."
}
```

---

### Flows

#### Standard Registration & Approval
1. User visits `/register`, fills form, submits.
2. API creates user with role `User`, returns token.
3. Frontend detects role `User`, shows toast "Wait for admin approval", navigates to `/login`.
4. An admin (with appropriate permissions) goes to user management, edits the user, changes role to `Editor`/`Moderator`/`Administrator`.
5. The newly upgraded user can now log in normally.

#### Login (Credentials – Without 2FA)
1. User enters email/password on `/login`, optionally checks "Remember me".
2. API validates credentials; if valid and role is admin, returns token and user (with `requires_2fa: false`).
3. Frontend stores token, sets auth state, navigates to `/dashboard`.

#### Login with Two‑Factor Authentication (New)
1. User enters email/password on `/login`, optionally checks "Remember me".
2. API validates credentials; if valid, role is admin, and 2FA is enabled, returns `requires_2fa: true` and a `pending_token`.
3. The login form is replaced by the `TwoFactorChallenge` component. The user enters a 6‑digit TOTP code **or** a recovery code.
4. Frontend sends `POST /auth/verify-2fa` with the pending token in the `Authorization` header and the code.
5. API verifies the code (TOTP then recovery). If valid, the pending token is revoked and a final token is issued.
6. Frontend calls `finalizeLogin`, stores the token and user, and navigates to `/dashboard`.

#### Social Login (Demo)
1. User clicks a social button on login/register page.
2. Frontend calls `GET /auth/{provider}/redirect`, receives `redirect_url`, and redirects the browser.
3. User lands on mock consent page, clicks "Authorize".
4. Mock provider redirects to `GET /api/auth/{provider}/callback?code=...&state=...`.
5. API processes login: if user exists and role is admin, returns token + user as JSON. If new user or role `User`, returns 403.
6. The browser displays JSON; the frontend callback page is bypassed.

#### Password Reset
1. User clicks "Forgot Password" on login page, enters email.
2. API returns demo reset link; frontend extracts token+email and navigates to `/reset-password`.
3. User sets new password, submits. API resets password, returns success. Frontend redirects to login.

---

### Edge Cases

- **Login with invalid credentials:** 403 with message "Invalid credentials."
- **Login with valid credentials but role `User`:** 403 with "Admin only. Users are not allowed." Activity log written.
- **Password with missing number/letter: The API returns a 422 Unprocessable Entity with a descriptive error message, e.g., “The password must contain at least one number.” The front‑end shows an inline error before submission.
- **Login with valid credentials, 2FA enabled, but invalid 2FA code:** 403 from `/auth/verify-2fa`. The pending token is **not** revoked, so the user can retry without re‑entering their password.
- **Login using a recovery code:** Accepted at the 2FA challenge. The backend automatically detects it’s a recovery code after the TOTP check fails.
- **Pending token expiration:** If the user delays more than 5 minutes after the first login step, the pending token becomes invalid. The user must restart the login flow from the credentials step.
- **Social login for new user:** user created with role `User`, then immediately blocked with 403. User exists in DB but cannot login.
- **Social login for existing admin user:** succeeds, token returned. 2FA is **not** checked during social login; if the user has 2FA enabled, they will bypass it when using social login (known limitation).
- **Concurrent token management:** No token limit per user; all tokens (including pending tokens) are valid until deleted or expired.
- **Password reset with invalid/expired token:** Laravel password broker throws `RuntimeException`, controller returns 400 with broker error message.
- **Registration with duplicate email:** validation returns 422 with standard errors.
- **Remember me cookie vs token:** Sanctum token expiration is set only for token lifetime; no separate session cookie. "Remember me" extends full token expiration; pending tokens always expire after 5 minutes regardless.
- **Disable 2FA using a recovery code:** The Security Settings page now accepts recovery codes. If TOTP verification fails, the backend falls back to recovery code verification, allowing users who lost their authenticator to still disable 2FA.
- **Multiple pending tokens:** Each login attempt creates a fresh pending token. Only the token used in `/auth/verify-2fa` is revoked upon success.

---

### Tests

Currently, there are no automated tests (unit, feature, or E2E) for the authentication module. The project includes database factories and seeders for development and manual testing.

- `UserFactory`: generates users with random roles, configurable states (`withRole`, `unverified`, `withoutPassword`, `lastActiveAt`).
- `UserSeeder`: creates a configurable number of users per role.
- `DatabaseSeeder`: creates a default `admin@example.com` (Administrator) and `user@example.com` (User).

**Recommendation:** Add feature tests for critical paths: registration (validation, role assignment), login (admin success, user denial, invalid credentials), two‑step 2FA login (valid TOTP, valid recovery code, invalid code, expired pending token), logout, password reset, social login callback, and role‑based gate enforcement.

---

### Notes

#### Security Considerations

- **Rate Limiting:** No rate‑limiting is applied on auth endpoints (login, forgot password, verify‑2fa, etc.). This exposes the application to brute‑force attacks. It is strongly recommended to add Laravel's built‑in rate limiter (e.g., `throttle:6,1` for login and verify‑2fa).
- **Terms Acceptance:** The `accepted_terms` field is validated on the server but not stored; it only ensures the checkbox was ticked. This is acceptable for a demo but should be recorded with a timestamp in production for auditability.
- **Email Verification:** Auto‑verification is enabled for convenience; in production, a real email verification flow (with signed URLs) should be implemented.
- **Token Storage:** Tokens are stored in `localStorage`, which is vulnerable to XSS. A more secure approach would be to use HTTP‑only cookies, though the current setup is common for SPAs. Ensure strict Content Security Policy (CSP) and input sanitization.
- **Pending Token Lifetime:** The 5‑minute window reduces the attack surface for the 2FA challenge. Ensure server clocks are synchronized to avoid premature expiration.

#### Limitations

- **401 Handling on Frontend:** The Axios instance in `api.js` does not include an interceptor for 401 responses. Consequently, when a token expires or is invalidated, API calls fail silently, and the user will not be automatically redirected to login. The UI may appear broken until a manual page refresh or re‑login. To fix this, add a response interceptor that clears local storage and redirects to `/login` on any 401 status.
- **Social Login Frontend Integration:** The intended React route `/auth/:provider/callback` is never triggered because the OAuth flow redirects directly to the API endpoint that returns JSON. For a proper SPA flow, the mock callback should redirect to a frontend URL with the token in the query string or fragment, or the API should set the token as an HTTP‑only cookie and redirect. Currently, the user sees raw JSON after social login, which breaks the UX.
- **Social Login & 2FA:** The social login flow does **not** enforce 2FA. If a user has 2FA enabled and logs in via a social provider, they will receive a token without going through the 2FA challenge. This is a deliberate simplification for the demo; a production implementation would integrate the 2FA step into the social callback.
- **Password Reset Demo Dependency:** The `reset_link` returned in the forgot password response is meant for demo only; in production, it must be sent via email. The frontend’s automatic navigation to the reset page also relies on this link.
- **No Token Refresh:** Sanctum does not provide token refresh. Long‑lived tokens with expiration (30 days for "remember me") are used. No mechanism exists to extend a token’s life without full re‑login.

#### Additional Notes

- The `SocialAuthController` uses `Cache::get` to validate the authorization code. This works for a single‑server setup but would need a shared cache (Redis/Memcached) in a multi‑server environment.
- The `UserObserver::created` event is mentioned for registration logging; if it’s not set up, the comment should be updated.
- All auth controllers are invocable, which keeps routing concise but may hinder testing if dependency injection becomes complex.
- Recovery codes are stored as a JSON array of Bcrypt‑hashed values. The `TwoFactorService` currently verifies a recovery code by comparing against every hash; this is fine for 8 codes but would need optimization for larger sets.