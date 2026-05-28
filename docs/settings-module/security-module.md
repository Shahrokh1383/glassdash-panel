---

# Security Module Documentation

## 1. Overview
The Security Module encompasses **authentication** (login, registration, social OAuth, password reset, 2FA challenge) and **account security settings** (password change, two-factor authentication management, active session/token revocation). It is built with:

- **Backend**: Laravel , Sanctum for token-based authentication, PragmaRX/Google2FA for TOTP, BaconQrCode for QR generation.
- **Frontend**: React with React Router 6, Context API for state management, Axios for HTTP, and a custom toast notification system.

All endpoints are protected or publicly accessible as defined in `routes/api.php`. The module ensures admin-only access to certain resources and implements a pending-token mechanism for 2FA verification.

---

## 2. Business Rules

### Authentication
- **Registration**: New users can register. If the created user’s role is `User` (non-admin), they are not automatically logged in; they must wait for admin approval. Admin-role registrations directly log in.
- **Login**: Standard credential check. If 2FA is enabled (`two_factor_confirmed_at` not null), the server returns a temporary token with ability `2fa-pending`. The client must then verify a TOTP or recovery code to obtain the full access token.
- **2FA Challenge**: The pending token is valid for 5 minutes. Failed verification does not invalidate it; the user can retry. A successful verification returns the final Sanctum token.
- **Remember Me**: When selected, the final token is created with a 30-day expiration; otherwise, the token never expires (session until revoked).
- **Social Login**: Supports OAuth2 redirect/callback flow. Currently mocked. Social login bypasses 2FA—no 2FA check is performed during social authentication.
- **Password Reset**: The `forgot-password` endpoint (demo only) returns a reset link in the response. The frontend extracts the token from the URL and sends it with the new password. In production, the link must be emailed.
- **Logout**: Revokes the current access token.

### Security Settings
- **Change Password**: Requires current password. Validation: minimum 8 characters, at least one letter and one number. No other sessions are revoked after password change.
- **2FA Management**:
  - **Enable**: User initiates setup, receives a secret and QR code. Secret is stored but `two_factor_confirmed_at` remains null until confirmation.
  - **Confirm**: Submits a 6-digit TOTP. On success, 2FA is confirmed, and 8 plaintext recovery codes are generated and shown once.
  - **Disable**: Requires a valid TOTP or recovery code. The used recovery code is **not consumed** in the current implementation (demo limitation).
- **Recovery Codes**: Stored hashed. Each code is a random 10-character string. A method `replaceRecoveryCode` exists but is unused. Codes can be reused multiple times (demo limitation).
- **Session Management**: Lists all personal access tokens for the user (name, last used, creation date). The current token cannot be revoked (403). Other tokens can be revoked, ending those sessions.

### Authorization & Roles
- Admin-only routes are protected by Laravel Gates and policies (`can:` middleware).
- Frontend applies role-based component guards (`ProtectedRoute allowedRoles`), but the server is the ultimate authority.
- Social login is restricted to admin roles only (frontend checks but also enforced by backend).

### Known Demo Limitations
- No rate limiting on auth endpoints.
- Recovery codes are not single-use; they remain valid after use.
- No automatic token refresh; expired tokens result in a 401 without automatic redirection.
- Password reset link is returned in the API response (must be emailed in production).
- Pending tokens ignore “remember me” duration (always 5 min).
- Social login bypasses 2FA.

---

## 3. Backend

### 3.1 Routes (`routes/api.php`)
Relevant security routes:

| Method | URI | Controller/Method | Middleware | Description |
|--------|-----|-------------------|------------|-------------|
| POST | `/auth/register` | `RegisterController` | — | Register a new user |
| POST | `/auth/login` | `LoginController` | — | Login, returns pending token if 2FA required |
| POST | `/auth/verify-2fa` | `VerifyTwoFactorController` | `auth:sanctum`, `abilities:2fa-pending` | Verify 2FA code, return final token |
| POST | `/auth/forgot-password` | `ForgotPasswordController` | — | Request password reset link |
| POST | `/auth/reset-password` | `ResetPasswordController` | — | Reset password with token |
| GET | `/auth/{provider}/redirect` | `SocialAuthController@redirect` | — | OAuth redirect |
| GET | `/auth/{provider}/callback` | `SocialAuthController@callback` | — | OAuth callback |
| POST | `/auth/logout` | `LogoutController` | `auth:sanctum` | Revoke current token |
| POST | `/settings/change-password` | `SecurityController@changePassword` | `auth:sanctum` | Change password |
| POST | `/settings/2fa/enable` | `SecurityController@enableTwoFactor` | `auth:sanctum` | Start 2FA setup |
| POST | `/settings/2fa/confirm` | `SecurityController@confirmTwoFactor` | `auth:sanctum` | Confirm 2FA with TOTP |
| POST | `/settings/2fa/disable` | `SecurityController@disableTwoFactor` | `auth:sanctum` | Disable 2FA (with code) |
| GET | `/settings/tokens` | `TokenController@index` | `auth:sanctum` | List active tokens |
| DELETE | `/settings/tokens/{id}` | `TokenController@destroy` | `auth:sanctum` | Revoke a token (not current) |

### 3.2 Controllers

- **`SecurityController`**  
  Handles password change, 2FA enable/confirm/disable. Uses `TwoFactorService` for logic and `ChangePasswordRequest`, `ConfirmTwoFactorRequest`, `DisableTwoFactorRequest` for validation.

- **`TokenController`**  
  Lists tokens with a flag `is_current` for the active session. Prevents self-revocation.

- **Auth Controllers** (not detailed but referenced):  
  `RegisterController`, `LoginController`, `VerifyTwoFactorController`, `ForgotPasswordController`, `ResetPasswordController`, `SocialAuthController`, `LogoutController`. These manage authentication flows and token creation with Sanctum abilities.

### 3.3 Services

**`TwoFactorService`**
- `generateSecret()`: Creates a new TOTP secret.
- `generateQrCodeSvg(holderEmail, secret)`: Generates inline SVG QR code.
- `verify(secret, code)`: Validates TOTP with a time window of 2.
- `generateRecoveryCodes()`: Returns array of 8 plaintext codes.
- `hashRecoveryCodes(array)`: Hashes codes for storage.
- `enableForUser(user, secret)`: Saves secret, nullifies confirmed_at.
- `confirm(user)`: Sets confirmed_at, stores hashed recovery codes, returns plaintext codes.
- `verifyRecoveryCode(user, code)`: Checks a code against stored hashes.
- `replaceRecoveryCode(user, usedCode)`: Replaces a single used code (unused).
- `disable(user)`: Clears 2FA fields.

### 3.4 Requests (Validation)
- **`ChangePasswordRequest`**: `current_password` required, `new_password` required, confirmed, `Password::min(8)->letters()->numbers()`.
- **`ConfirmTwoFactorRequest`**: `code` required, string, size 6.
- **`DisableTwoFactorRequest`**: `code` required, string, min:6, max:255 (allows recovery codes up to 10 chars).

### 3.5 Sanctum Abilities
- Login returns a token with ability `2fa-pending` if 2FA is enabled. The `verify-2fa` endpoint is guarded by `abilities:2fa-pending`.
- Final token is created with ability `*` (all abilities), or no specific ability check is enforced on other routes beyond `auth:sanctum`.

---

## 4. Frontend

### 4.1 Pages
- **`LoginPage`**: Manages multi-step flow (`credentials` / `2fa`). Stores `pendingToken` in state, handles submission for initial login and 2FA verification. Not shown but described.
- **`RegisterPage`**, **`ForgotPasswordPage`**, **`ResetPasswordPage`**: Standard forms, navigate accordingly.
- **`SocialCallbackPage`**: Unused in current flow; designed to extract OAuth parameters but bypassed because the real backend callback returns JSON.
- **`SettingsPage`**: Renders `ProfileTab` or `SecurityTab` based on active tab.

### 4.2 Security Components
- **`SecurityTab`**: Container that orchestrates `RecoveryCodesPanel`, `PasswordSection`, `TwoFactorSection`, `SessionsSection` using `useSettingsData` hook.
- **`RecoveryCodesPanel`**: Displays recovery codes with auto-dismiss after 60 seconds.
- **`PasswordSection`**: Form for changing password with client-side validation (min 8 chars, at least one number), toggle visibility.
- **`TwoFactorSection`**: Handles enable flow (setup QR), confirm (enter TOTP), and disable (enter TOTP or recovery code). Shows inline secret copy.
- **`SessionsSection`**: Lists tokens, allows revoke with modal confirmation. Cannot revoke current session.

### 4.3 State Management & Hooks
- **`AuthContext`**: Provides `user`, `login`, `finalizeLogin`, `logout`, `register`, `forgotPassword`, `resetPassword`, `handleSocialCallback`, `updateUser`. Manages token persistence in `localStorage`.
- **`useSettingsData`**: Fetches profile and tokens, exposes 2FA states, and mutation methods (`changePassword`, `enable2FA`, `confirm2FA`, `disable2FA`, `revokeToken`). Maps `two_factor_confirmed_at` to `is2FAEnabled`.

### 4.4 Services (Axios)
- **`authService`**: `login`, `register`, `verify2FA` (with custom Auth header), `logout`, `forgotPassword`, `resetPassword`, `handleSocialCallback`.
- **`settingsService`**: `changePassword`, `enable2FA`, `confirm2FA`, `disable2FA`, `getTokens`, `revokeToken`.
- **`api.js`**: Axios instance with base URL from env, automatically attaches token from `localStorage` unless a custom `Authorization` header is present.

### 4.5 UI Utilities
- **`ToastContext`**: Global toast notifications for success/error feedback.
- **`Modal`**: Reusable modal for session revoke confirmation.
- **`GlassCard`**: Styled wrapper.

---

## 5. API Contract

### 5.1 POST /auth/login
**Request**  
```json
{
  "email": "user@example.com",
  "password": "secret",
  "remember": false
}
```
**Responses**  
- **200 (no 2FA)**:
```json
{
  "token": "1|...",
  "user": { ... }
}
```
- **200 (2FA required)**:
```json
{
  "requires_2fa": true,
  "pending_token": "2|...",
  "message": "2FA code required"
}
```
- **422**: Validation errors.

### 5.2 POST /auth/verify-2fa
**Headers**: `Authorization: Bearer <pending_token>`  
**Body**:
```json
{
  "code": "123456",     // TOTP or recovery code
  "remember": false
}
```
**Responses**  
- **200**:
```json
{
  "token": "3|...",
  "user": { ... }
}
```
- **401**: Invalid/expired pending token.
- **422**: Invalid code.

### 5.3 POST /auth/register
**Body**: `{ name, email, password, password_confirmation, ... }`  
**Response** (admin role): `{ token, user }`  
**Response** (user role): `{ user, message }` without token.

### 5.4 POST /auth/forgot-password
**Body**: `{ email }`  
**Response** (demo): `{ message, reset_link: "https://...?token=...&email=..." }`  
*Production must only return message.*

### 5.5 POST /auth/reset-password
**Body**: `{ token, email, password, password_confirmation }`  
**Response**: `{ message }`.

### 5.6 GET /auth/{provider}/callback?code=...&state=...
**Response**: `{ token, user }`. Frontend stores and redirects.

### 5.7 POST /settings/change-password
**Headers**: `Authorization: Bearer <token>`  
**Body**: `{ current_password, new_password, new_password_confirmation }`  
**200**: `{ message }`  
**422**: `{ message, errors }` (current password incorrect or validation).

### 5.8 POST /settings/2fa/enable
**200**: `{ message, secret, qr_code }` (qr_code is inline SVG)  
**409**: Already enabled.

### 5.9 POST /settings/2fa/confirm
**Body**: `{ code }` (6-digit)  
**200**: `{ message, recovery_codes: [...] }` (plaintext codes)  
**400**: Setup not initiated.  
**422**: Invalid code.

### 5.10 POST /settings/2fa/disable
**Body**: `{ code }` (TOTP or recovery code)  
**200**: `{ message }`  
**400**: 2FA not enabled.  
**422**: Invalid code.

### 5.11 GET /settings/tokens
**200**:
```json
{
  "data": [
    {
      "id": 1,
      "name": "auth_token",
      "last_used_at": "2026-05-28T12:00:00.000000Z",
      "created_at": "...",
      "is_current": true
    }
  ]
}
```

### 5.12 DELETE /settings/tokens/{id}
**200**: `{ message }`  
**403**: Attempt to revoke current token.  
**404**: Token not found.

---

## 6. Flow

### 6.1 Login with 2FA
1. User enters credentials on `/login` (step = `credentials`).
2. Frontend calls `POST /auth/login`.
3. Backend returns `requires_2fa: true` + `pending_token`.
4. Frontend stores `pendingToken` in state, switches to step `2fa`, displays input for code.
5. User enters 6-digit code or recovery code, submits.
6. Frontend sends `POST /auth/verify-2fa` with the pending token as Bearer.
7. If valid, backend returns final `token` and `user`.
8. Frontend stores token and user, navigates to `/dashboard`.

### 6.2 2FA Setup
1. User clicks “Set Up” in Security tab.
2. `POST /settings/2fa/enable` -> frontend receives `secret` + `qr_code` SVG.
3. Frontend displays QR and secret; user scans with app.
4. User enters the TOTP and submits.
5. `POST /settings/2fa/confirm` with code.
6. Backend confirms, generates recovery codes, returns them.
7. Frontend shows `RecoveryCodesPanel` for 60 seconds.

### 6.3 Disable 2FA
1. User clicks “Disable 2FA”, then enters a TOTP or recovery code.
2. `POST /settings/2fa/disable` with code.
3. Backend verifies code (TOTP or recovery) and disables 2FA.

### 6.4 Change Password
1. User fills current and new password on `PasswordSection`.
2. Client-side validates (min 8, has number) and sends `POST /settings/change-password`.
3. Backend checks current password, updates, returns success.
4. All other sessions remain active.

### 6.5 Session Revocation
1. User sees list of sessions; current session marked.
2. Clicks “Revoke” on another session -> modal confirmation.
3. `DELETE /settings/tokens/{id}`.
4. Backend verifies it is not the current token, deletes, returns success.
5. Frontend removes token from list.

---

## 7. Edge Cases

| Scenario | Handling |
|----------|----------|
| **2FA pending token expired** | `verify-2fa` returns 401. Frontend must prompt re-login (not handled gracefully; user sees an error message). |
| **User refreshes page during 2FA setup** | `pendingToken` lost, user must re-enter password. No recovery. |
| **Recovery code reuse** | Works multiple times (demo). In production, would consume and replace. |
| **Disabling 2FA with already-used recovery code** | Succeeds because codes are not consumed. Acceptable for demo. |
| **Invalid 2FA code (wrong, expired)** | Returns 422, error displayed inline, user can retry. |
| **Current token revocation attempted** | 403 forbidden. Prevents accidental lockout. |
| **Password change with wrong current password** | 422 with message. |
| **Empty token list** | `SessionsSection` shows “No active sessions found.” |
| **Expired/revoked token on any request** | No global 401 handler; the specific API call fails, may show generic error toast. |
| **Social login for non-admin role** | Backend denies; frontend would also show “Access Denied” and redirect to login. |
| **Register with role “User”** | No token returned; user informed about admin approval. |
| **Multiple devices** | Each login creates a new token with name “auth_token”. Session list shows duplicates with same name; only `is_current` and dates differentiate them. |

---

## 8. Tests

No automated tests exist for this module.

---

## 9. Notes

- **Pending token design**: The ability `2fa-pending` elegantly restricts what the user can do before 2FA is solved. The token is stored in memory, preventing CSRF reuse.
- **Recovery code panel auto-dismiss**: Adds an urgency for the user to save codes, but the timer (60s) may be too short; consider extending or providing a manual dismiss only.
- **Token naming**: All tokens named `auth_token`; it would be better to include a device name or client-supplied label.
- **No forced logout on password change**: A conscious decision. If a “logout all other sessions” feature is needed later, add a dedicated endpoint.
- **OAuth2 flow disconnect**: The `SocialCallbackPage` is dead code. Keep or remove based on future plans.
- **Security hardening for production**:
  - Add rate limiting to auth endpoints.
  - Implement recovery code consumption.
  - Add global 401 interceptor to redirect to login.
  - Force 2FA also for social logins (if desired).
  - Send password reset link via email, not in response.
  - Use HTTPS in production.
- **Maintainability**: The `TwoFactorService` is well-encapsulated and ready for extension. The frontend hooks provide clean separation of concerns.

---