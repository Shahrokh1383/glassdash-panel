---
# User Management Module – Documentation

## 1. Overview
The User Management module enables administrators and moderators to view, create, edit, delete, export and monitor users.  
It provides a paginated, searchable user table, KPI statistic cards, CSV export, and an admin‑only creation/update flow.  
The module is part of a larger admin dashboard and is accessible only to authenticated users with the appropriate roles (Administrator, Moderator for viewing; Administrator for write operations).

---

## 2. Business Rules

### Roles & Permissions
| Action            | Administrator | Moderator | Editor | User |
|-------------------|---------------|-----------|--------|------|
| View users list   | ✅            | ✅        | ❌     | ❌   |
| View user stats   | ✅            | ✅        | ❌     | ❌   |
| View single user  | ✅            | ✅        | ❌     | ❌   |
| Create user       | ✅            | ❌        | ❌     | ❌   |
| Update user       | ✅            | ❌        | ❌     | ❌   |
| Delete user       | ✅ (hard, cannot delete self) | ❌ | ❌ | ❌ |
| Export users CSV  | ✅            | ❌        | ❌     | ❌   |

**Important:**  
- Only Administrators can perform write operations.  
- Moderators have read‑only access to the user list and stats.  
- A user **cannot delete their own account** (to be enforced).  
- Password changes are **not allowed** via the admin panel – only through the separate “Forgot Password” flow.

### User Status
- A user’s status is computed dynamically:  
  - **online** – if `last_active_at` is within the last 5 minutes.  
  - **offline** – otherwise, including when `last_active_at` is null.  
- Status is not stored; it is a virtual accessor on the model.

### User Statistics (KPI Cards)
- **Total Users**: count of all non‑deleted users.  
- **Active Now**: users whose `last_active_at` is within the last 5 minutes.  
- **New Today**: users created today (by `created_at` date).  
- **Premium Users**: currently counts users with the role `Administrator`.  
  *Note: This is a temporary placeholder for demo purposes; in a real system this would represent a premium subscription or separate role.*

### CSV Export
- Exports all **non‑trashed** users.  
- Columns: ID, Name, Email, Phone, Bio, Role, Status, Last Active At, Created At, Updated At.  
- Soft‑deleted users are excluded from the export.

### Email Verification
- When an administrator creates a user, the email is automatically considered verified (`email_verified_at` set to `now()`).  
- No verification email is sent because the project does not include a mailing service.  
- This is a conscious simplification for a demo/admin‑only user creation context.

### User Deletion
- Deletion must be a **hard delete** (permanently removes the record from the database).  
- Self‑deletion is strictly prohibited.  
- The current codebase contains a soft‑delete implementation that will be removed; the final behaviour is a permanent deletion with a proper confirmation dialog that does **not** allow an admin to delete themselves.

---

## 3. Backend

### 3.1 Technology Stack
- **Framework**: Laravel (with Sanctum for API authentication)  
- **Database**: MySQL (or compatible) via Eloquent ORM  
- **Enum**: `App\Enums\UserRole` – Administrator, Editor, Moderator, User  

### 3.2 Models
**`App\Models\User`**
- Uses `HasApiTokens`, `HasFactory`, `Notifiable`, `SoftDeletes`.  
- Fillable fields: `name`, `email`, `password`, `role`, `email_verified_at`, `phone`, `bio`, `avatar`, `last_active_at`.  
- Hidden: `password`, `remember_token`.  
- Casts:  
  - `email_verified_at` → datetime  
  - `last_active_at` → datetime  
  - `password` → hashed  
  - `role` → `UserRole` enum  
  - `deleted_at` → datetime  
- Virtual attribute `status`: computed as described in Business Rules.

### 3.3 Services
**`App\Services\UserService`**  
- `listUsers(array $filters)`: paginated search by name/email, ordered by latest, max 100 per page.  
- `createUser(array $data)`: hashes password, sets `email_verified_at` to now, defaults role to `User` if not provided.  
- `updateUser(User $user, array $data)`: if password present, hashes it; uses `$user->update()` then returns `fresh()`.  
- `deleteUser(User $user)`: **Must be changed to a hard delete** (`$user->forceDelete()`). Currently uses soft delete.  
- `exportUsers()`: generates a CSV array; **must exclude trashed users** (use `User::query()->cursor()` instead of `withTrashed()`).  
- `getStats()`: returns the KPI numbers as described.

**`App\Services\UserExportService`**  
- `downloadCsv()`: creates a `StreamedResponse` using `UserService::exportUsers()` with a timestamped filename.

### 3.4 HTTP Layer
**Controllers**  
`App\Http\Controllers\UserController` – methods:  
- `index(Request $request)`: list users (paginated, searchable).  
- `store(StoreUserRequest $request)`: create user, 201 response.  
- `show(int $id)`: show single user.  
- `update(UpdateUserRequest $request, int $id)`: update user.  
- `destroy(int $id)`: delete user (currently soft delete; to be changed to hard delete, 204 response).  
- `stats()`: returns KPI data.  
- `export()`: triggers CSV download.

**Form Requests**  
- `StoreUserRequest`: validates name, email (unique), password (min 8, must contain at least one letter and one number, confirmed), role (required, valid enum), optional phone and bio.  
- `UpdateUserRequest`: fields are `sometimes`, email uniqueness ignores current user ID, role enum validation, optional phone/bio. No password field.

**Authorization**  
- Gates defined in `App\Providers\AuthServiceProvider`: `view-users`, `create-users`, `update-users`, `delete-users`, `export-users`.  
- Routes are protected with `auth:sanctum` and the corresponding `can:` middleware.

**API Routes** (`routes/api.php`, under `/users` prefix)  
| Method | URI         | Action   | Middleware         |
|--------|-------------|----------|--------------------|
| GET    | /users      | index    | can:view-users     |
| POST   | /users      | store    | can:create-users   |
| GET    | /users/stats| stats    | can:view-users     |
| GET    | /users/export | export | can:export-users   |
| GET    | /users/{id} | show     | can:view-users     |
| PUT    | /users/{id} | update   | can:update-users   |
| DELETE | /users/{id} | destroy  | can:delete-users   |

**Resource Transformation**  
`App\Http\Resources\UserResource::formatUser(User $user)` – returns a consistent array with all visible fields and ISO 8601 dates.

### 3.5 Notes on Required Backend Fixes
- **Hard delete**: replace `$user->delete()` with `$user->forceDelete()` in `UserController::destroy()`.  
- **Self‑deletion guard**: add a check that the authenticated user’s ID does not equal the target user ID.  
- **CSV export**: remove `withTrashed()` from `UserService::exportUsers()`.  
- **Soft delete removal**: remove `SoftDeletes` trait from the User model and `deleted_at` from casts and fillable if not needed.

---

## 4. Frontend

### 4.1 Technology Stack
- React (with React Router v6)  
- Custom hooks, context (Auth, Search, Toast)  
- Axios HTTP client with token interceptor  
- SCSS/CSS for styles (not shown in full here, but referenced)

### 4.2 Key Components
**`UsersPage`** (`src/pages/users/UsersPage.jsx`)  
- Main page rendering KPI cards (`UserStatsCards`), user table (`UsersTable`), and modals for create/edit/delete.  
- Fetches data via `useUsersData` and `useUserStats` hooks.  
- Registers a global search handler in the `SearchContext` so the top bar search works on this page.  
- Only shows “Add User” and “Export” buttons if the current user is an Administrator.

**`UserStatsCards`** (`src/components/users/UserStatsCards.jsx`)  
- Renders four `StatCard` components with data from the stats API.  
- Currently all `change` props are null; trend indicators can be added later.

**`UsersTable`** (`src/components/users/UsersTable.jsx`)  
- Displays users in a paginated, responsive table with avatar initials, role badge, status badge, and formatted dates.  
- Pagination controls with configurable visible page numbers.  
- Edit/delete action buttons appear only for Administrators.

**`UserForm`** (`src/components/users/UserForm.jsx`)  
- Used for both create and edit modes.  
- In create mode: includes name, email, role, password, password confirmation, phone, bio.  
- In edit mode: excludes password fields entirely.  
- Client‑side validation: name required, email format, password length and confirmation (create only).

**`StatCard`, `GlassCard`, `TableCard`, `Modal`, `StatusBadge`, `SearchBar`** – shared UI components used throughout.

### 4.3 Hooks & Services
**`useUsersData`** (`src/hooks/users/useUsersData.js`)  
- Manages list of users, pagination, search, loading/error states.  
- Provides functions: `performSearch(query)`, `changePage(page)`, `deleteUser(id)`, `createUser(data)`, `updateUser(id, data)`, `exportUsers()`.  
- Aborts previous requests on new fetch to avoid race conditions.  
- Extracts pagination meta from the API response.

**`useUserStats`** (`src/hooks/users/useUserStats.js`)  
- Fetches the KPI stats on mount and provides a `refetch` function.

**`usersService`** (`src/services/users/usersService.js`)  
- Axios wrapper for all `/users` API endpoints.  
- `export()` sets `responseType: 'blob'` to handle CSV download.

### 4.4 Routing & Protection
- `UsersPage` is rendered inside a `ProtectedRoute` with `allowedRoles={["Administrator", "Moderator"]}`.  
- If a user with a non‑allowed role tries to access the page, they see “Access Denied”.  
- `GeneralLayout` wraps all protected pages and includes the sidebar, top header, and background effects.

### 4.5 Auth & Role Checks
- The `useAuth` hook provides the current user object, which includes `role`.  
- Frontend uses `user.role === 'Administrator'` to conditionally show admin‑only controls.

---

## 5. API Contract

### 5.1 Common Response Envelope
Successful responses:
```json
{
  "success": true,
  "data": { ... },
  "meta": { ... }       // only for paginated lists
}
```
Error responses follow Laravel validation format.

### 5.2 Endpoints

#### 5.2.1 List Users
```
GET /api/users
```
**Query parameters**  
- `search` (string, optional) – searches in name and email.  
- `per_page` (integer, default 15, max 100).  
- `page` (integer, default 1).

**Response (200)**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "...",
      "email": "...",
      "phone": "...",
      "bio": "...",
      "avatar": null,
      "role": "Administrator",
      "status": "online",
      "last_active_at": "2026-05-25T10:30:00.000000Z",
      "email_verified_at": "2026-05-20T12:00:00.000000Z",
      "created_at": "2026-05-20T12:00:00.000000Z",
      "updated_at": "2026-05-25T10:31:00.000000Z",
      "deleted_at": null
    }
  ],
  "meta": {
    "current_page": 1,
    "last_page": 5,
    "per_page": 15,
    "total": 72
  }
}
```

#### 5.2.2 Create User
```
POST /api/users
```
**Body (JSON)**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123",
  "password_confirmation": "secret123",
  "role": "Editor",
  "phone": "123456789",
  "bio": "About me"
}
```
- `password` min 8 chars, must contain at least one letter and one number, `role` must be valid enum value.  
**Response (201)** – single user resource (no meta).

#### 5.2.3 Show User
```
GET /api/users/{id}
```
**Response (200)** – user resource.

#### 5.2.4 Update User
```
PUT /api/users/{id}
```
**Body (JSON)** – any of the fields (except password).  
**Response (200)** – updated user resource.

#### 5.2.5 Delete User
```
DELETE /api/users/{id}
```
**Response (204)** – no content.  
*After fix: permanent deletion; returns 403 if user tries to delete themselves.*

#### 5.2.6 User Statistics
```
GET /api/users/stats
```
**Response (200)**
```json
{
  "success": true,
  "data": {
    "total_users": 150,
    "active_now": 23,
    "new_today": 5,
    "premium_users": 12
  }
}
```

#### 5.2.7 Export Users CSV
```
GET /api/users/export
```
**Response (200)** – CSV file with headers, `Content-Type: text/csv; charset=UTF-8`.

---

## 6. Flows

### 6.1 Viewing the User List
1. Administrator/Moderator navigates to `/dashboard/users`.  
2. `UsersPage` mounts, `useUsersData` fetches page 1 with default per_page.  
3. The page renders KPI cards (via a separate API call) and the user table.  
4. User can type in the global search bar; after debounce, the list is filtered and reset to page 1.  
5. Pagination controls load new pages without full page reload.

### 6.2 Creating a New User
1. Admin clicks “Add User” button → modal opens with `UserForm` in create mode.  
2. Form fields: name, email, role, password, confirm password, phone, bio.  
3. Client‑side validation runs; if errors, they appear inline.  
4. On valid submit, `POST /api/users` is called.  
5. Backend validates again, creates user with hashed password and verified email.  
6. On success, toast notification, modal closes, list reloads to page 1.

### 6.3 Editing a User
1. Admin clicks edit icon on a row → modal opens with `UserForm` in edit mode, pre‑filled with user data (no password fields).  
2. Only allowed fields can be modified.  
3. Submit calls `PUT /api/users/{id}`.  
4. List refreshes on current page.

### 6.4 Deleting a User
1. Admin clicks delete icon → a confirmation modal appears.  
2. After confirming, `DELETE /api/users/{id}` is called.  
3. **After fix:** Backend performs a hard delete after ensuring the admin is not deleting themselves.  
4. On success, toast notification, list refreshes.

### 6.5 Exporting Users
1. Admin clicks “Export” button.  
2. `GET /api/users/export` is called with `responseType: 'blob'`.  
3. A temporary download link is created and triggered, file is saved locally.

### 6.6 Statistics Refresh
- Stats are fetched once on page load; no auto‑refresh in the current implementation.

---

## 7. Edge Cases & Required Fixes

### 7.1 Self‑deletion Prevention
**Current state:** Not implemented.  
**Required:** Add a check in `UserController::destroy()` (or policy) that prevents the authenticated user from deleting their own account. Return 403 Forbidden with an appropriate message.

### 7.2 Hard Delete vs Soft Delete
**Current state:** User model uses `SoftDeletes`, `deleteUser()` calls `$user->delete()` (soft). The frontend button says “Delete Permanently” but performs a soft delete.  
**Required:** Remove `SoftDeletes`, change delete logic to `forceDelete()`. Update the deletion modal wording to simply “Delete” (or “Delete User”) and ensure the action is permanent.  
*This is a significant security and consistency issue that must be addressed.*

### 7.3 CSV Export Includes Trashed Users
**Current state:** `UserService::exportUsers()` uses `User::withTrashed()->cursor()`.  
**Required:** Remove `withTrashed()` to export only active (non‑deleted) users.

### 7.4 Password Change via Admin Panel
**Current implementation already prevents this** – edit form does not include password fields, and `UpdateUserRequest` does not accept `password`. This is correct and must remain so.

### 7.5 `premium_users` Stat Naming
- The name is a placeholder. It actually counts Administrators. In a real scenario, this would likely count users with a premium subscription or a dedicated `Premium` role. The current implementation is acceptable for the demo.

### 7.6 Handling Non‑Existent User IDs
- All endpoints return a 404 ModelNotFoundException (converted to JSON error) for invalid IDs.

### 7.7 Large Data Sets
- List query is capped at 100 per page.  
- Export uses a cursor to avoid memory exhaustion.

---

## 8. Tests (Suggested)

Although no automated tests are provided, the following test cases should be implemented:

**Backend (PHPUnit/Feature)**  
- Admin can create a user; response includes correct data.  
- Validation errors are returned for missing/invalid fields.  
- Moderator can list users but cannot create/update/delete.  
- Admin cannot delete themselves (403).  
- Delete actually removes the record (not soft delete).  
- Stats endpoint returns correct counts.  
- CSV export contains the expected columns and excludes deleted users.  
- Search filters users correctly.  
- Pagination meta is correct.

**Frontend (Jest/React Testing Library)**  
- UserForm validates required fields.  
- UsersTable renders empty state, loading state, and user rows.  
- Admin sees “Add User” and edit/delete buttons, Moderator does not.  
- Pagination controls work correctly.  
- Delete confirmation modal triggers the correct API call.

---

## 9. Notes

- The user module is part of a larger admin dashboard; the sidebar and layout are shared across pages.  
- The `SearchContext` enables a global search bar that can be used by any page; `UsersPage` registers its search handler on mount.  
- The `UserResource` does not use Laravel API Resources; it’s a static helper for consistency.  
- The `status` attribute is computed and not persisted – it depends on the `last_active_at` timestamp being updated elsewhere (e.g., via a middleware).  
- All API responses are wrapped in a `{ success, data, meta }` envelope for uniformity.  
- The project does not include an email service; `email_verified_at` is automatically set for admin‑created users.  
- The decision to prevent password changes through the admin panel is intentional and should remain.
