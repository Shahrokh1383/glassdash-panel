
---

## Overview
The profile module allows an authenticated user to view and update their personal information (name, email, phone, bio) and manage their avatar (upload, view, delete). It is part of the settings section of the admin dashboard.

## Business Rules
- **Authentication required**: All operations require a valid Sanctum token.
- **Email uniqueness**: Email must be unique across all users, except the current user.
- **Profile fields**:  
  - Name: required, max 255 characters.  
  - Email: required, valid email, max 255 characters.  
  - Phone: optional, max 30 characters.  
  - Bio: optional, max 500 characters.
- **Avatar**:  
  - Only image files (jpeg, png, jpg, gif) up to 2 MB are accepted.  
  - A user can have at most one avatar; uploading a new one deletes the previous.  
  - Deleting the avatar removes it permanently from storage.
- **Role display**: The `role` field is an enum cast to its string value in the response.
- **No rate limiting**: Not implemented for this module (practice project).

## Backend

### Controller
`App\Http\Controllers\Settings\ProfileController`  
- `profile()` – returns the authenticated user’s profile data.  
  The `role` field is cast to its scalar value (enum→string) via a defensive check, though the User model’s `$casts` guarantees an enum instance.
- `update(UpdateProfileRequest)` – validates and updates name, email, phone, bio. Returns the updated user via `$user->fresh()`.
- `uploadAvatar(UploadAvatarRequest)` – stores the uploaded image in `storage/app/public/avatars`, deletes the old avatar if present, saves the new path to `user.avatar`. Returns the public URL built with `asset('storage/...')`.
- `deleteAvatar()` – removes the avatar file from the public disk and sets `user.avatar` to null. No error if no avatar exists.

### Form Requests
- `UpdateProfileRequest`: validates name, email (unique ignoring current user), optional phone, optional bio.
- `UploadAvatarRequest`: validates `avatar` as required image with allowed mime types and max 2 MB.

### Storage
Avatar files are stored on the `public` disk under `avatars/`. The public URL is generated using Laravel’s `asset()` helper, which relies on `APP_URL` configuration. There is no CDN or S3 integration.

### Routes (from `api.php`)
```
GET    /api/settings/profile     → profile()
PUT    /api/settings/profile     → update()
POST   /api/settings/avatar      → uploadAvatar()
DELETE /api/settings/avatar      → deleteAvatar()
```
All are inside the `auth:sanctum` middleware group.

## Frontend

### Pages and Components
- `SettingsPage` – container with tab navigation (Profile, Security).  
- `ProfileTab` – displays and edits profile information; handles avatar actions.  
- `GlassCard`, `Modal` – reusable UI components.

### State Management
- **Global user state**: `AuthContext` holds the user object (loaded from `GET /settings/profile`) and exposes an `updateUser` function to merge partial updates. The user object is persisted in `localStorage`.
- **Local profile state**: `useSettingsData` hook maintains a separate `profile` state (also fetched from the same endpoint) and offers mutations (`updateProfile`, `handleAvatarUpload`, `handleAvatarDelete`). This creates two copies of the profile data; the component manually synchronizes the global state after successful mutations.

### Avatar Handling Logic (ProfileTab)
- **Display**: Shows avatar image (from `profile.avatar` URL) or initials (generated from name).
- **Upload**: Triggers a file input, calls `handleAvatarUpload(file)`. On success, returns the new URL; the component then updates the global user’s avatar via `updateUser({ avatar: newAvatarUrl })`.
- **Delete**: Opens a modal to preview and confirm deletion. Calls `handleAvatarDelete()`, which currently always returns `null` (both on success and failure). The component unconditionally calls `updateUser({ avatar: null })` and closes the modal. This can cause the UI to remove the avatar even if the server request fails (known inconsistency).

### Services
`settingsService.js` wraps API calls with axios, automatically attaching the Bearer token from `localStorage`.

## API Contract

### GET /settings/profile
Response `200`:
```json
{
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "Administrator",
    "phone": "+123456789",
    "bio": "Developer",
    "avatar": "http://example.com/storage/avatars/abc.jpg",
    "status": "online",
    "two_factor_confirmed_at": "2026-01-01T00:00:00.000000Z"
  }
}
```
- `avatar` is `null` if not set.
- `status`: "online" or "offline" (based on last activity).

### PUT /settings/profile
Request body (JSON):
```json
{
  "name": "John Updated",
  "email": "john2@example.com",
  "phone": "+987654321",
  "bio": "Updated bio"
}
```
Response `200`:
```json
{
  "message": "Profile updated successfully.",
  "data": { ... } // fresh user object (same structure as GET)
}
```
Errors: `422` with validation messages.

### POST /settings/avatar
Request: `multipart/form-data` with field `avatar` (file).  
Response `200`:
```json
{
  "message": "Avatar uploaded successfully.",
  "avatar_url": "http://example.com/storage/avatars/new.jpg"
}
```
Errors: `422` (invalid file).

### DELETE /settings/avatar
Response `200`:
```json
{
  "message": "Avatar removed."
}
```
No error is returned if no avatar exists (graceful no-op).

## Flow

### View Profile
1. Frontend mounts `SettingsPage`, `useSettingsData` fetches `GET /settings/profile` and stores it in local state.
2. `ProfileTab` reads `profile` and populates form fields and avatar display.

### Update Profile
1. User edits fields and submits.
2. `ProfileTab` calls `updateProfile(data)` → `PUT /settings/profile`.
3. On success, the hook re-fetches profile (or you can consider it updates from response). The component then merges the changes into global `AuthContext` via `updateUser`.
4. Sidebar and other consumers reactively update.

### Upload Avatar
1. User clicks edit button → file dialog opens.
2. On file selection, `handleAvatarUpload(file)` → `POST /settings/avatar` with multipart.
3. On success, hook updates local profile avatar URL; component calls `updateUser({ avatar: newAvatarUrl })` to sync global state.

### Delete Avatar
1. User clicks avatar → modal opens with preview and delete button.
2. Confirm delete calls `handleAvatarDelete()` → `DELETE /settings/avatar`.
3. Current implementation: regardless of success or failure, the modal closes and `updateUser({ avatar: null })` is called, removing avatar from UI. (See edge cases.)

## Edge Cases
- **Avatar file exceeds 2 MB or wrong type**: Server returns 422; UI shows toast error.
- **Network failure during upload/delete**: Toast error displayed. For delete, the UI may incorrectly remove the avatar (because `updateUser({ avatar: null })` is called unconditionally) – this is an inconsistency that should be guarded with a success check.
- **Concurrent avatar operations**: Not guarded; last operation wins due to sequential async calls.
- **Missing avatar on delete**: The API handles it gracefully (no error).
- **Email conflict**: Update returns 422; error displayed in toast.
- **Empty phone/bio**: Allowed; `nullable` validation passes.
- **Role cast issue**: The defensive `instanceof` check ensures a string value is always returned, even if the enum casting fails for cached/deserialized objects.

## Tests
No automated tests exist for this module.

## Notes
- Profile data is also used by `AuthContext` for initial user hydration (via `getUser()`). This causes sensitive fields like `phone`, `bio`, `status`, and `two_factor_confirmed_at` to be stored in `localStorage`. For a production app, consider limiting the hydration payload to identity fields only.
- The dual state (local `profile` in hook vs global `AuthContext.user`) can be simplified by treating `AuthContext` as the single source of truth and removing the local copy.
- Avatar URL generation uses `asset()` and depends on correct `APP_URL`. No `ASSET_URL` or cloud storage is configured.