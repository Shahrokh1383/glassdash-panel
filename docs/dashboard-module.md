---

# Dashboard Module Documentation

## Overview
The Dashboard module provides a role-based, real-time administrative overview of the application. It aggregates key metrics into summary cards, renders a revenue chart for administrators, displays recent system activity (filtered by permissions), lists the latest transactions, and shows recently registered users. The frontend communicates with a dedicated API endpoint, uses a custom context for state management, and automatically tracks admin page visits for analytics.

---

## Business Rules
1. **Role-Based Visibility**  
   - **Administrator**: Sees all sections: Total Revenue card, Active Users card, Total Orders card, Conversion Rate card, Revenue chart, Recent Activity, Recent Transactions, New Users.  
   - **Editor/Moderator**: Sees: Active Users card, Total Orders card, Conversion Rate card, Recent Activity, New Users. They do **not** see Total Revenue, Revenue Chart, or Recent Transactions.  
   - Other roles (e.g., `User`) are **denied access** to the dashboard entirely (enforced by frontend `ProtectedRoute` and backend authentication).

2. **Permissions Mapping** (Gates defined in `AuthServiceProvider`):
   - `view-revenue` → `Administrator` only  
   - `view-transactions` → `Administrator` only  
   - `view-revenue-chart` → `Administrator` only  
   - `view-active-users` → `Administrator`, `Editor`, `Moderator`  
   - `view-total-orders` → `Administrator`, `Editor`, `Moderator`  
   - `view-conversion-rate` → `Administrator`, `Editor`, `Moderator`  
   - `view-recent-activity` → defined but **not enforced in backend** (all roles see recent activity)  
   - `view-new-users` → defined but **not enforced** (all roles see new users)  
   (See Notes regarding these unused gates.)

3. **Revenue Chart**  
   - Only returned when Gate `view-revenue-chart` passes.  
   - Supports three periods: `daily` (default), `weekly`, `monthly`.  
   - Data is aggregated by completed orders (`status = 'completed'`).  
   - Format of date grouping: `%Y-%m-%d` for daily, `%Y-%u` (year-week number) for weekly, `%Y-%m` for monthly.

4. **Conversion Rate**  
   - Formula: `(Total registered users / Page views with URL containing '/register') * 100`.  
   - If denominator is 0, rate is 0.  
   - The match uses `LIKE '%/register%'` by design (matches any URL path containing `/register`).

5. **Recent Activity**  
   - For users **without** `view-revenue`, financial activity types are excluded. The list of filtered types is hardcoded: `['order_created']`.  
   - Activities are limited to the 5 most recent entries.  
   - Each activity includes the initiating user (if available) and a description.

6. **Recent Transactions**  
   - Only returned if Gate `view-transactions` passes (Administrator).  
   - Shows the 5 most recent orders with associated user and product.

7. **New Users**  
   - Returns the 4 most recently registered users, including their computed `status` (online/offline based on `last_active_at` within last 5 minutes).

8. **Admin Page Tracking**  
   - Every admin page visit is recorded via `POST /api/track/admin-page`.  
   - Tracks `page_url`, `session_id` (persisted in localStorage), `device`, `browser`, and `country` (country currently `null`).  
   - The request requires `track-admin-page` Gate (`Administrator`, `Editor`, `Moderator`).  
   - Two side effects: inserts a record into `page_views` for analytics, and logs an activity (`admin_page_visited`) for the dashboard's recent activity feed.

---

## Backend

### Route
- `GET /api/dashboard`  
  - **Middleware**: `auth:sanctum`  
  - **Controller**: `DashboardController@index`  
  - **Query Parameter**: `period` (optional, values: `daily`, `weekly`, `monthly`; default `daily`)

### Controller: `DashboardController`
- Located at `app/Http/Controllers/DashboardController.php`
- Injects `DashboardService` via constructor.
- Calls `$this->dashboardService->getData($request->user())` and returns JSON: `{ success: true, data: ... }`.

### Service: `DashboardService`
- Located at `app/Services/DashboardService.php`
- Method `getData(User $user): array` constructs the response array with keys:
  - `cards` – associative array of metric cards depending on Gates (keys: `total_revenue`, `active_users`, `total_orders`, `conversion_rate`).
  - `revenue_chart` – array of `{date, revenue}` objects or `null` if not allowed.
  - `recent_activity` – array of activity objects (possibly filtered).
  - `recent_transactions` – array of transaction objects or `null` if not allowed.
  - `new_users` – array of user objects.

#### Helper methods:
- `getCards(User $user)` – checks individual Gates and builds the `cards` array.
- `getRevenueChart(string $period)` – queries completed orders with SUM of `amount`, grouped by date format.
- `getRecentActivity(User $user)` – fetches 5 latest `ActivityLog` entries; if user lacks `view-revenue`, excludes types in `$financialActivityTypes` (currently `['order_created']`).
- `getRecentTransactions()` – fetches 5 latest orders with `user` and `product` relations.
- `getNewUsers()` – fetches 4 latest users with selected columns and appends `status` accessor.

### Models and Relationships
- **User** (`App\Models\User`)
  - Has `role` cast to `UserRole` enum.
  - Has `last_active_at` datetime (used for online/offline status).
  - Accessor `getStatusAttribute()`: returns `'online'` if last active within 5 minutes, else `'offline'`. If `last_active_at` is null, returns `'offline'`.
  - Relationships: `orders`, `activityLogs`, `pageViews`.

- **Order** (`App\Models\Order`)
  - Fillable: `user_id`, `product_id`, `amount`, `status`.
  - `status` enum: `'pending'`, `'processing'`, `'completed'`.
  - Belongs to `User` and `Product`.

- **ActivityLog** (`App\Models\ActivityLog`)
  - No `updated_at` column (only `created_at`).
  - Fillable: `user_id`, `type`, `description`, `created_at`.
  - Belongs to `User`.

- **PageView** (`App\Models\PageView`)
  - No timestamps, only `visited_at`.
  - Fillable: `page_url`, `session_id`, `user_id`, `device`, `browser`, `country`, `visited_at`.

- **Product** (`App\Models\Product`)
  - Fillable: `name`, `price`.

### Gates (Authorization)
Defined in `AuthServiceProvider`:
- `view-revenue` → `Administrator`
- `view-transactions` → `Administrator`
- `view-revenue-chart` → `Administrator`
- `view-active-users` → `Administrator, Editor, Moderator`
- `view-total-orders` → `Administrator, Editor, Moderator`
- `view-conversion-rate` → `Administrator, Editor, Moderator`
- `view-recent-activity` → `Administrator, Editor, Moderator` (unused in service)
- `view-new-users` → `Administrator, Editor, Moderator` (unused)
- `track-admin-page` → `Administrator, Editor, Moderator`

### Observers & Activity Logging
- `UserActivityObserver` logs `user_registered` on creation and `profile_updated` on updates (excluding timestamps, password, etc.).
- `OrderActivityObserver` logs `order_created` with order amount.
- These observers use `ActivityLogService`.

### Admin Page Tracking
- Route: `POST /api/track/admin-page`  
  - Middleware: `auth:sanctum`, `can:track-admin-page`  
  - Controller: `AdminPageViewController` (invokable)  
  - Validates via `AdminPageViewRequest` (`page_url`, `session_id`, `device`, `browser`, `country`).  
  - Creates a `PageView` record and logs `admin_page_visited` activity.

### Database Migrations
- `products`: `id`, `name`, `price`, timestamps.
- `orders`: `id`, `user_id` (FK to users, cascade delete), `product_id` (nullable, null on delete), `amount` (decimal 10,2), `status` (enum), timestamps.
- `activity_logs`: `id`, `user_id` (nullable, null on delete), `type` (string), `description` (text), `created_at` (timestamp default current).
- `page_views`: `id`, `page_url`, `session_id` (index), `user_id` (nullable), `device`, `browser`, `country`, `visited_at` (index). Composite index on `(visited_at, session_id)`.

---

## Frontend

### Technology Stack
- React (with hooks, context)
- React Router v6 (nested routes)
- Chart.js (via `chart.js/auto`)
- Axios (API client)
- Custom CSS (glassmorphism)

### Route Structure (`AppRoutes.jsx`)
- Public auth routes (`/login`, `/register`, etc.)
- Protected dashboard routes under `/dashboard` wrapped in `ProtectedRoute` → `GeneralLayout`.
  - `/dashboard` → `DashboardPage` (index)
  - `/dashboard/analytics`, `/dashboard/users`, `/dashboard/settings`
- `ProtectedRoute` checks authentication and optionally `allowedRoles`.

### Dashboard Page (`DashboardPage.jsx`)
- Wraps content in `DashboardProvider` (provides dashboard context).
- `DashboardContent` component reads loading/error states and renders sections:
  - `DashboardCards`
  - `RevenueChartSection` + `RecentActivity` in one row
  - `RecentTransactions`
  - `NewUsersList`

### Dashboard Context (`DashboardContext.jsx`)
- Provides: `data`, `loading`, `error`, `refetch`, `period`, `changePeriod`, `userRole`.
- Uses internal `period` state (default `daily`) and fetches data via `useDashboardData(period)`.

### Data Fetching Hook (`useDashboardData.js`)
- Makes GET request to `/dashboard` with `period` param via `dashboardService`.
- On error, displays a toast notification.
- Only sets `loading` true on first load; subsequent period changes do not show a global loader.

### Components
- **DashboardCards**: Renders 4 `StatCard` components for `total_revenue`, `active_users`, `total_orders`, `conversion_rate`. Only displays a card if its value is not `null`/`undefined` (so admins see all, others see only those returned by backend).
- **RevenueChartSection**: Uses Chart.js to render a bar chart. Handles theme changes via `useChartTheme`. Updates the chart data smoothly on period changes without destroying the canvas. The entire component is hidden until the first successful data load (guard `hasEverHadData`).
- **RecentActivity**: Renders an `ActivityCard` with the activity list. If no activities, shows fallback message.
- **RecentTransactions**: Renders a `TableCard` with a table of transactions. If `recent_transactions` is `null`, returns nothing (whole section hidden). If empty array, shows "No recent transactions". Includes "View All" and "Export" (print PDF) buttons.
- **NewUsersList**: Renders a `GlassCard` with the 4 newest users, each with an avatar, name, email, and registration date.

### Shared Components
- `StatCard`, `GlassCard`, `ActivityCard`, `TableCard`, `ChartCard`, `PeriodTabs`, `StatusBadge`, `Avatar`, `SearchBar`, `TiltWrapper`, `BackgroundOrbs`.

### Admin Page Tracking (`useAdminTracking.js`)
- Placed inside `GeneralLayout`.
- On every route change, sends `POST /api/track/admin-page` with current path, a persistent `session_id`, and device/browser info (country is `null`). Silently catches errors.
- Uses `getDeviceInfo()` for device and browser detection.

---

## API Contract

### GET /api/dashboard

**Headers**
```
Authorization: Bearer <token>
Accept: application/json
```

**Query Parameters**
| Name   | Type   | Required | Default | Description                               |
|--------|--------|----------|---------|-------------------------------------------|
| period | string | No       | daily   | Aggregation period: daily, weekly, monthly|

**Response 200 (OK)**
```json
{
  "success": true,
  "data": {
    "cards": {
      "total_revenue": 15000.50,       // only for Administrator
      "active_users": 12,
      "total_orders": 340,
      "conversion_rate": 5.23
    },
    "revenue_chart": [                  // null for non-admin
      { "date": "2026-05-01", "revenue": 1200.00 },
      { "date": "2026-05-02", "revenue": 950.00 }
    ],
    "recent_activity": [
      {
        "type": "order_created",
        "description": "Order #123 created with amount $50.00.",
        "user": {
          "name": "John Doe",
          "avatar": null
        },
        "created_at": "2026-05-24T12:00:00.000000Z"
      }
    ],
    "recent_transactions": [           // null for non-admin
      {
        "id": 1,
        "user": "Jane Smith",
        "user_email": "jane@example.com",
        "product": "Widget",
        "amount": 75.00,
        "status": "completed",
        "created_at": "2026-05-23T10:30:00.000000Z"
      }
    ],
    "new_users": [
      {
        "id": 10,
        "name": "Alice",
        "email": "alice@example.com",
        "avatar": null,
        "created_at": "2026-05-24T11:00:00.000000Z",
        "last_active_at": "2026-05-24T11:30:00.000000Z",
        "status": "online"
      }
    ]
  }
}
```

**Authorization**  
- Only authenticated users with a valid Sanctum token.  
- Non-admin users will receive `cards` without `total_revenue`, and `revenue_chart`/`recent_transactions` as `null`.  
- `recent_activity` will have financial types filtered out if the user lacks `view-revenue`.

**Error Responses**
- `401 Unauthorized` if token invalid/missing.
- `500 Server Error` with toast notification on frontend.

---

## Flow

### Initial Dashboard Load
1. User logs in (restricted to `Administrator`, `Editor`, `Moderator`).
2. Frontend navigates to `/dashboard`.
3. `GeneralLayout` mounts → `useAdminTracking` fires a POST to `/track/admin-page` with the current path.
4. `DashboardPage` mounts → `DashboardProvider` initializes with `period = "daily"`.
5. `useDashboardData` sends `GET /api/dashboard?period=daily`.
6. Backend `DashboardController` calls `DashboardService::getData($user)`, applying Gates.
7. Response is stored in context.
8. `DashboardCards` renders only cards with non-null values.
9. `RevenueChartSection` creates the Chart.js instance after data arrives.
10. `RecentActivity`, `RecentTransactions`, `NewUsersList` render their data.

### Period Change (e.g., Weekly)
1. User clicks a `PeriodTabs` button.
2. Context's `changePeriod` updates state.
3. `useDashboardData` fetches new data with `period=weekly`.
4. The chart instance is updated via its `useEffect` — labels, data, and colors are replaced, and `chart.update('active')` triggers a smooth animation.
5. No full-page reload; loading indicator not shown for subsequent period changes.

### Theme Toggle
- `TopHeader` toggles `data-theme` attribute on `<html>`, dispatches `themeChanged` event.
- `useChartTheme` hook listens for this event and updates chart axis/grid colors accordingly.

### Recent Transactions Export
- Clicking "Export" calls `printTransactionsPDF`, which opens a new window with a formatted table and triggers the browser print dialog.

---

## Edge Cases

- **Empty Data Sets**:  
  - If `new_users` is empty, the list shows nothing (but the section remains).  
  - If `recent_transactions` is empty, a "No recent transactions" message is shown.  
  - If `recent_activity` is empty, "No recent activity" message appears.  
  - If `revenue_chart` data is empty, the chart section is not rendered at all (the `hasEverHadData` flag ensures the canvas stays hidden until first data appears).

- **Null Product for Order**:  
  The backend model allows `product_id` nullable; the frontend displays "N/A" if product name is missing.

- **User with no `last_active_at`**:  
  Status accessor returns `'offline'`. The frontend displays the date as usual.

- **Conversion Rate Denominator**:  
  If no page views match `%register%`, rate is `0` and displayed as `0.00%`.

- **Period Mismatch**:  
  If an invalid period is sent, the service defaults to daily format, returning data without error.

- **Chart & Theme Race Condition**:  
  The `useChartTheme` hook delays initial update to allow chart creation, preventing attempts to update a non-existent chart.

- **Unused Gate Definitions**:  
  The gates `view-recent-activity` and `view-new-users` exist but are not enforced. All dashboard-authorized roles receive those sections. If future restrictions are needed, these gates can be easily applied in the service.

---

## Tests

### Suggested Backend Test Scenarios
1. **Authorization**:  
   - Admin receives all keys (cards, chart, transactions, activity, new users).  
   - Editor/Moderator receives cards without `total_revenue`, `revenue_chart` and `recent_transactions` as `null`, activity filtered of financial types.  
   - Regular user (`User` role) gets 403 or redirect (handled by frontend).  

2. **Period Parameters**:  
   - Request with `period=weekly` returns data grouped by year-week.  
   - Request with invalid period defaults to daily grouping.  

3. **Activity Filtering**:  
   - Create an `order_created` activity; non-admin call to dashboard should exclude it from recent activity.  
   - Other activity types appear for all roles.  

4. **Conversion Rate**:  
   - Seed users and page views matching `/register`. Assert correct percentage.  
   - If zero register page views, rate is `0`.  

5. **Empty Data**:  
   - Dashboard with no orders, users, or activities returns appropriate empty arrays/values, and no server error.

6. **Recent Transactions**:  
   - Only admins get the list; verify shape includes user, product, and status.

### Suggested Frontend Test Scenarios
- **Rendering based on user role**: Mock API responses with/without `total_revenue`, `revenue_chart`, etc., and ensure corresponding UI elements are shown/hidden.
- **Period change**: Simulate click on period tabs and verify API call with correct parameter.
- **Theme toggle**: Ensure chart colors update without error.
- **Export PDF**: Ensure new window opens and contains transaction data.
- **Empty states**: Verify fallback messages render when arrays are empty.

---

## Notes

1. **Unused Gates**: `view-recent-activity` and `view-new-users` are defined but not checked in `DashboardService`. They are available for future use if role-based hiding of these sections is required.

2. **Financial Activity Filter Hardcoding**: The exclusion list `['order_created']` is defined inline. As the application grows and more financially sensitive activity types are added, it is recommended to either:
   - Add a property/flag on the `ActivityLogType` constants (e.g., `is_financial`) and filter dynamically.
   - Or maintain a configuration file/constant to avoid missing new types.  
   This is noted for future enhancement.

3. **Country Tracking**: Currently the frontend sends `null` for country. A future integration (e.g., IP geolocation) can populate this field.

4. **Conversion Rate URL Matching**: The `LIKE '%/register%'` pattern may match URLs like `/register-success` or `/password/register`. This is intentional per the product owner’s decision. If stricter matching is needed, consider changing to `LIKE '/register%'` or exact match.

5. **Chart Performance**: The Chart.js instance is never destroyed on period change; only `chart.update('active')` is called, which is efficient. However, on component unmount, the chart is properly destroyed to prevent memory leaks.

6. **Dashboard Toast Notifications**: API errors are shown via toast; success is not notified (assumed normal operation). The toast component already handles positioning and auto-removal.

7. **Auth Role Check on Login**: Frontend `AuthContext` login function validates that the returned user role is one of `Administrator`, `Editor`, `Moderator` before allowing access to the dashboard. This is a client-side guard; the backend also enforces permissions via Gates.

---