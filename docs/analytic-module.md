---

## 1. Overview

The **Analytics Module** tracks page views of admin dashboard users, collects session, device, browser, and country information, and provides a set of aggregated metrics and breakdowns. The module is used exclusively by authenticated users with roles **Administrator**, **Editor**, or **Moderator**. 

Key capabilities:
- **Page view tracking** on every route change inside the admin panel.
- **KPI overview**: total page views, unique visitors (by session), bounce rate, and average session duration.
- **Daily traffic chart**: page views and unique visitors per day.
- **Top pages** by view count.
- **Device, browser, country breakdowns** with percentages.
- Selectable time ranges: 7 days, 30 days (default), 90 days.
- Caching on both backend (server, 10 min) and frontend (client, 10 min) for fast UI rendering.

The analytics data is powered by a single `page_views` table. All endpoints require the `view-analytics` ability, granted to Administrator, Editor, and Moderator.

---

## 2. Business Rules

### 2.1 Access Control
- Only users with role `Administrator`, `Editor`, or `Moderator` can access the dashboard and, consequently, the analytics module.
- The frontend login flow prevents regular `User` role from entering the admin panel.
- The backend analytics routes are protected by the gate `can:view-analytics`.

### 2.2 Page View Tracking
- Each page visit by an admin user is recorded via `POST /api/track/admin-page`.
- A **session ID** is generated on the frontend and persisted in `localStorage`. It survives page refreshes but is browser‑instance specific.
- The following data is sent: `page_url`, `session_id`, `device`, `browser`, `country` (currently always `null`).
- Tracking is automatically triggered by the `useAdminTracking` hook on every route change inside the `GeneralLayout` (including dashboard, analytics, users, settings).

### 2.3 Metrics Definitions (current implementation)
- **Page Views** – total rows in `page_views` within the selected date range.
- **Unique Visitors** – distinct `session_id` values within the range.
- **Bounce Rate** – percentage of sessions that have **exactly one page view** in the range.
- **Average Session Duration** – average of `(MAX(visited_at) - MIN(visited_at))` per session, **excluding sessions with duration = 0** (i.e., only multi‑page sessions are considered).
- **Top Pages** – pages ranked by total view count.
- **Device / Browser / Country Breakdown** – each row counted individually (page‑view share). A session that visits multiple pages will inflate its device/browser/country in proportion to its page views.

### 2.4 Time Ranges
- Supported ranges: `7d`, `30d`, `90d`. Default `30d`.
- Dates are calculated from “now”, with start at `startOfDay()` and end at `endOfDay()`.

### 2.5 Caching Strategy
- **Backend** (Laravel Cache): each analytics query is cached for 600 seconds (10 minutes). Cache keys include the range.
- **Frontend** (in‑memory `Map`): after a successful fetch, the combined analytics object is stored with a 10‑minute TTL. On range change, the cache is checked first; if stale or missing, a full re‑fetch of all six endpoints is performed.

---

## 3. Backend

### 3.1 Database
**`page_views` table**
| Column       | Type                     | Description                                     |
|--------------|--------------------------|-------------------------------------------------|
| id           | bigint (PK)              | Auto‑increment.                                 |
| page_url     | varchar                  | Admin page path, e.g. `/dashboard/analytics`.   |
| session_id   | varchar (indexed)        | Client‑generated session identifier.            |
| user_id      | foreignId, nullable      | References `users.id`, set to null on user delete. |
| device       | varchar, nullable        | Device type (Desktop, Mobile, Tablet).          |
| browser      | varchar, nullable        | Browser name (Chrome, Firefox, etc.).           |
| country      | varchar, nullable        | Country code (currently always null).           |
| visited_at   | timestamp (indexed)      | When the page was viewed.                       |
| created_at / updated_at | –                | Model uses `public $timestamps = false`.        |

**Indexes:** `visited_at`, `session_id`, composite `[visited_at, session_id]`.

### 3.2 Service – `AnalyticsService`
All methods accept a range string, parse it to `[start, end]`, and return arrays.

- **`parseRange(string $range)`** – maps `'7d'`, `'90d'` or defaults to `'30d'`.
- **`getOverview(range)`** – returns `page_views`, `unique_visitors`, `bounce_rate` (percentage with 2 decimals), `avg_session_duration` (seconds, integer).  
  *Bounce logic:* Count sessions (group by `session_id`), compute those with `views == 1`.
- **`getTraffic(range)`** – daily aggregation: `DATE(visited_at)` as `date`, `COUNT(*)` as `page_views`, `COUNT(DISTINCT session_id)` as `visitors`.
- **`getTopPages(range, limit=10)`** – group by `page_url`, order by count descending, limit.
- **`getDevices(range)`** – group by `device`, include count and percentage over total rows.
- **`getBrowsers(range)`** – same as devices, group by `browser`.
- **`getCountries(range)`** – group by `country`, note that `country` is always null for now.

All queries are wrapped in `Cache::remember`.

### 3.3 Controller – `AnalyticsController`
Each endpoint method:
- Uses `AnalyticsFilterRequest` to validate `range` parameter (optional, defaults to `30d`).
- Calls the corresponding service method.
- Returns `{ success: true, data: ... }`.

### 3.4 Request Validation – `AnalyticsFilterRequest`
- `range` is sometimes a string, must be one of `7d`, `30d`, `90d`.

### 3.5 Tracking Endpoint
`POST /api/track/admin-page` – handled by `AdminPageViewController` (not shown in detail but evident from routes). Gate: `can:track-admin-page`. Expects body: `page_url`, `session_id`, `device`, `browser`, `country`.

### 3.6 Authorization Gates (relevant)
- `view-analytics` – Admin, Editor, Moderator.
- `track-admin-page` – same roles.

---

## 4. Frontend

### 4.1 Architecture Overview
The analytics page uses a dedicated context provider: `AnalyticsProvider` which wraps `AnalyticsPage` content. It manages the selected `range` and fetches all six datasets simultaneously via `useAnalyticsData` hook. The UI is composed of several presentation components.

### 4.2 Data Flow
1. `AnalyticsProvider` sets initial range `30d`.
2. `useAnalyticsData` checks frontend cache; if invalid, calls `Promise.all` with all six service functions.
3. On success, merges results into `data` object and updates frontend cache.
4. When user changes range (`AnalyticsPeriodTabs`), `changeRange` updates state, triggering a new fetch.
5. While re‑fetching, a thin overlay spinner appears on the traffic chart area (not the whole page), and a global “Updating data…” banner.

**Components:**
- `AnalyticsOverviewCards` – displays four KPI cards.
- `AnalyticsTrafficSection` – combined bar+line chart using Chart.js, with period tabs.
- `AnalyticsTopPages` – ranked list of top pages.
- `AnalyticsDevicesChart` – doughnut chart.
- `AnalyticsBrowsersList` – horizontal progress bars.
- `AnalyticsCountriesList` – same structure as browsers.

All components read from `useAnalytics()` context.

### 4.3 Session Tracking
`useAdminTracking` hook (called in `GeneralLayout`) runs on every route change:
- Generates/retrieves a UUIDv4 `session_id` stored in `localStorage` under key `admin_tracking_session_id`.
- Detects `device` and `browser` via `getDeviceInfo()` (user agent parsing).
- Sends a POST to `/track/admin-page` with `country` set to `null`.

Duplicates are prevented by tracking only when `location.pathname` changes (using a ref).

### 4.4 Caching Details
In‑memory cache (`analyticsCache.js`): keys are range strings, values are { data, timestamp }. TTL 10 minutes. The hook tries cache first; on range change it will re‑fetch regardless (since cache is per range). The cache is cleared implicitly if TTL expires.

### 4.5 Error Handling
If any of the six parallel requests fail, the entire fetch fails. The UI shows a generic error message “Failed to load analytics data.” inside the analytics page if `error` exists and no previous data is available. No partial rendering.

---

## 5. API Contract

Base URL: `/api`

### 5.1 Analytics Endpoints
All require `Authorization: Bearer <token>` and the `view-analytics` ability.

| Method | Endpoint                | Query Params | Success Response (data field)              |
|--------|-------------------------|--------------|--------------------------------------------|
| GET    | `/analytics/overview`   | `range` (optional, default `30d`) | `{ page_views: int, unique_visitors: int, bounce_rate: float, avg_session_duration: int }` |
| GET    | `/analytics/traffic`    | `range`      | Array of `{ date: string, page_views: int, visitors: int }` |
| GET    | `/analytics/top-pages`  | `range`      | Array of `{ page_url: string, count: int }` |
| GET    | `/analytics/devices`    | `range`      | Array of `{ device: string, count: int, percentage: float }` |
| GET    | `/analytics/browsers`   | `range`      | Array of `{ browser: string, count: int, percentage: float }` |
| GET    | `/analytics/countries`  | `range`      | Array of `{ country: string, count: int, percentage: float }` |

All responses have `success: true` wrapper.

### 5.2 Tracking Endpoint
`POST /api/track/admin-page`  
Headers: `Authorization: Bearer ...`  
Body (JSON):
```json
{
  "page_url": "/dashboard/analytics",
  "session_id": "uuid-string",
  "device": "Desktop",
  "browser": "Chrome",
  "country": null
}
```
Response: (presumably `{ success: true }`)

---

## 6. Flow

### 6.1 Page Visit Tracking
```
[User loads admin page]
  -> GeneralLayout mounts
    -> useAdminTracking() reads current path
    -> generates/gets session_id from localStorage
    -> detects device/browser via user agent
    -> POST /api/track/admin-page (fire-and-forget)
  -> On route change, same process repeats, deduplicated by path.
```

### 6.2 Analytics Data Loading
```
[User navigates to /dashboard/analytics]
  -> AnalyticsPage mounts, AnalyticsProvider initializes with range="30d"
  -> useAnalyticsData checks client cache for "30d" -> miss -> fetch
  -> Promise.all of 6 GET requests to backend
  -> Backend checks its own cache (Laravel Cache); if hit, returns cached; else queries DB.
  -> Data merged, set in state, cached in frontend.
  -> UI renders all components.
```

### 6.3 Range Change
```
[User clicks "7 Days" tab]
  -> changeRange("7d") updates context
  -> useAnalyticsData detects new range, checks cache for "7d" -> if miss, new fetch sequence
  -> Existing chart updates with smooth transition (Chart.js update).
```

---

## 7. Edge Cases & Known Issues (with Recommendations)

### 7.1 Bounce Rate Calculation (Major Issue)
**Current**: Bounce = sessions with exactly 1 page view.  
**Problem**: This counts any single‑page visit as a bounce, regardless of time spent or engagement. Many analytics tools define a bounce as a session with a single page view **and no further interaction** (or a short time on page). Moreover, a user who lands on `/dashboard` and then leaves without interacting is considered bounced—maybe correct. But if a user spends several minutes reading the page, it’s still a bounce. Additionally, tracking admin pages means “bounce” may be less meaningful; a user might be doing everything on one page (e.g., dashboard).  
**Recommendation**: Reconsider what constitutes a meaningful visit. A common approach is to add an engagement threshold (e.g., session duration > 0, or an event). Alternatively, keep this definition but clearly document that it’s purely “single‑page sessions”. The documentation already notes the definition; for future iterations, you might want to track “engaged sessions” separately.

### 7.2 Average Session Duration Excluding Single‑Page Sessions
**Current**: Sessions with duration = 0 are excluded via `HAVING duration > 0`.  
**Effect**: The average only considers sessions that visited at least two pages (multi‑page sessions). This may be intended to measure “engaged” sessions, but the metric label “Avg Session Duration” is misleading.  
**Suggestion**: Rename metric to “Avg. Session Duration (Multi‑page Sessions)” to be transparent. Alternatively, include all sessions and define duration as 0 for single‑page sessions; the average would then drop, giving a different picture.

### 7.3 Sessions Crossing Range Boundaries
**Problem**: Bounce rate and session duration are computed only on records **within the selected range**. If a session starts before the range and continues inside, or starts inside and ends after, the counts and durations are inaccurate.  
Example: A user visits a page at 23:55 on day before range, then again at 00:05 (inside range). Within the range, the session shows 1 page view → counted as bounced, and duration = 0. In reality, the session is multi‑page and not bounced.  
**Correct approach**: When computing session‑based metrics, you should consider the **full session** that has any activity in the range. To do this, first identify all `session_id`s that have at least one `visited_at` between start and end, then retrieve the full timeline for those sessions (MIN and MAX overall), count total pages, and decide bounce/duration from the complete dataset. This may require an additional query or a union.  
**Recommendation**: Document this limitation and plan a refactor. For now, the data will be skewed near range boundaries.

### 7.4 Device/Browser/Country Percentage Calculation
**Issue**: Percentages are based on total page views, not unique sessions. A user on mobile who navigates 10 pages will make mobile appear 10× more prominent than a desktop user with 1 page. The user requirement says “if user entered with any device, system should register it and if he went to other pages, not register again”. That means percentages should be **session‑based**: count each distinct `session_id` only once per device/browser/country.  
**Current code**: `COUNT(*)` grouped by device, percentage over total rows.  
**Required fix**: Use `COUNT(DISTINCT session_id)` grouped by device, and base total on `COUNT(DISTINCT session_id)` across all sessions. This will align with the requirement.  
**Impact**: The doughnut chart and progress bars will reflect actual session distribution, not page-view distribution. The change should be made in `AnalyticsService` methods `getDevices`, `getBrowsers`, `getCountries`.

### 7.5 Country Always Null
`country` is never populated by frontend; backend expects it but always receives `null`. The `countries` endpoint currently returns a single entry `Unknown` with 100%. This is a placeholder for future IP‑geolocation feature. Mention that this is unimplemented.

### 7.6 Error Handling – No Partial Data Fallback
If one of the six endpoints fails (e.g., 500 error), the entire analytics page shows an error, even if other data could be rendered. This is acceptable as per your requirement, but note that it’s a fragile UX. Consider a future enhancement to catch individual errors and display partial data with per‑section error indicators.

### 7.7 Session ID Persistence
Session ID is stored in `localStorage`. Clearing browser data or using a different browser creates a new session. This behavior matches your intention. However, if the same user logs in from two different browsers, they will appear as two unique visitors, which is acceptable.

### 7.8 Cache Inconsistency
Backend and frontend caches have equal TTL (10 min) but are independent. It’s possible the backend cache expires and the frontend still serves stale data for a short while. Also, range change triggers a fetch that may hit backend cache (fresh or stale) depending on timing. Since the data is not mission‑critical, this is fine.

---

## 8. Tests (Recommended Scenarios)

### 8.1 Backend Unit/Feature Tests
- **Range parsing**: Verify `parseRange` returns correct start/end for `7d`, `30d`, `90d`, and invalid defaults to `30d`.
- **Empty data set**: All endpoints return empty arrays/zeros when no page views exist.
- **Overview calculation**:
  - Given multiple sessions, verify unique visitors count distinct session IDs.
  - Bounce rate: sessions with 1 page counted as bounced; sessions with >1 not bounced.
  - Average session duration: sessions with 1 page excluded; multi‑page session duration = max - min.
- **Traffic**: Daily grouping correct, dates ordered.
- **Top pages**: Limit 10 by default, order descending.
- **Percentages**: Check that percentages sum to 100 (within rounding) for devices/browsers/countries.
- **Cache**: Call service method twice with same range; second call should not hit DB (use mock).
- **Authorization**: Test that non‑admin roles get 403 on analytics routes.

### 8.2 Frontend Tests
- **AnalyticsProvider** initial state and range change triggers re‑fetch.
- **Cache logic**: mock API, verify second mount uses cache, no network call.
- **Error state**: mock failing API, ensure error message renders and no data displayed.
- **Loading state**: spinner shown initially, then data appears.
- **Component rendering**: with mock data, verify all cards, charts, lists display correct values.
- **Tracking hook**: simulate route change, verify `trackAdminPage` is called with correct path, session id, device info, and not called twice for same path.

### 8.3 Integration Tests
- Full flow: POST a few page views, then GET analytics endpoints and assert results match inserted data.
- Range change via API parameter yields different aggregation.

---

## 9. Notes

- The module is self‑contained and relies only on the `page_views` table and Sanctum auth.
- Future enhancements could include:
  - IP geolocation to populate `country`.
  - Engagement metrics (scroll depth, click events).
  - Export analytics as CSV/PDF.
  - Real‑time dashboard via WebSockets (currently cached static data).
- The current device/browser detection uses simple user‑agent parsing and may miss newer browsers or devices. Consider using a library like `ua-parser-js` for more accuracy.
- The Chart.js theme hook `useChartTheme` is robust and prevents memory leaks.
- The backend uses `visited_at` indexing, which is adequate for range queries. As data grows, consider partitioning by date.

---