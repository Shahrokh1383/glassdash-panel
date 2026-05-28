
# GlassDash Admin Panel

**A modern, glassmorphism‑styled admin dashboard built with Laravel and React.**  
GlassDash simulates a real‑world admin panel for managing users, monitoring analytics, and securing the application with two‑factor authentication – all powered by realistic fake data.

> This is a practice project, not connected to real services. All data is seeded locally; social login and email flows are mocked for demonstration purposes.

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Running the Application](#running-the-application)
- [Seeding & Fake Data](#seeding--fake-data)
- [Role‑Based Access Control](#role-based-access-control)
- [Authentication Flow](#authentication-flow)
- [Key Pages & Features](#key-pages--features)
- [Environment Variables](#environment-variables)
- [License](#license)

## Overview

GlassDash is a full‑stack admin panel that combines a powerful Laravel backend with a sleek React frontend. Its glassmorphism UI provides a modern, semi‑transparent look with 3D floating orbs and fluid animations.

The panel is intended for **Administrators, Moderators, and Editors** (regular Users cannot log in). It offers:

- **Dashboard** with revenue, orders, conversions, activity logs, and visitor statistics.
- **Analytics** showing unique visitors, bounce rate, average session duration, top pages, device/browser/country breakdowns, and traffic sources.
- **User management** with full CRUD operations.
- **Profile & security settings** including avatar upload, two‑factor authentication (2FA), and session revocation.

All data is seeded through Laravel factories and seeders, making the panel feel alive without any external connections.

## Key Features

- Full authentication system – Register, login, forgot/reset password, social login mock (OAuth via mock provider).
- Role‑based access – Three admin roles (Administrator, Moderator, Editor) with granular permissions. Registered users receive the User role and cannot enter the admin area unless an admin upgrades them.
- Dynamic dashboard – Revenue chart, recent transactions, page views, activity logs, new users list, and recent activity feed.
- Comprehensive analytics – Traffic overview chart, top pages list, unique visitors, bounce rate, average session duration, device distribution, browser breakdown, country map, and traffic source chart (all driven by fake data).
- User management – View, create, edit, and delete users; stats cards for total, active, new, and premium users.
- Profile & security – Update profile, upload/remove avatar, enable 2FA with QR code and recovery codes, view and revoke active sessions.
- Glassmorphism design – Fully custom CSS with light/dark themes, responsive layout, and smooth animations.
- Massive fake data – Seeded via `php artisan migrate --seed`; generates hundreds of users, orders, page views, and activity logs.

## Tech Stack

| Layer      | Technology                               |
|------------|------------------------------------------|
| Backend    | Laravel 12, PHP 8.2+, Sanctum (SPA auth) |
| 2FA        | pragmarx/google2fa-laravel, Bacon QR Code |
| Frontend   | React 19, React Router 7, Axios          |
| Charts     | Chart.js 4                               |
| Build Tool | Vite 8                                   |
| Database   | MySQL (default)                          |
| Styling    | Custom CSS (CSS variables, glassmorphism)|
| Fake Data  | Laravel Factories & Seeders              |

## Project Structure

```
glassdash-panel/
├── back-end/               # Laravel application
│   ├── app/
│   │   ├── Enums/            UserRole, ActivityLogType
│   │   ├── Http/
│   │   │   ├── Controllers/  Auth, Dashboard, Analytics, Users, Settings, Tracking
│   │   │   ├── Middleware/   CheckRole
│   │   │   ├── Requests/     Form requests
│   │   │   └── Resources/    UserResource
│   │   ├── Models/           User, Product, Order, PageView, ActivityLog
│   │   ├── Observers/        Activity logging observers
│   │   ├── Services/         Business logic (Auth, Analytics, Dashboard, etc.)
│   │   └── Providers/        App, Auth service providers
│   ├── database/
│   │   ├── factories/        Fake data generators
│   │   └── seeders/          Database seeders
│   └── ...
├── front-end/               # React SPA
│   └── src/
│       ├── components/       Organized by feature (auth, dashboard, analytics, users, settings, shared)
│       ├── context/           React Contexts (Auth, Dashboard, Analytics, Search)
│       ├── hooks/             Custom hooks
│       ├── pages/             Top‑level page components
│       ├── services/          Axios API services
│       ├── routes/            App routing
│       ├── utils/             Helpers
│       └── css/               Modular CSS files
└── docs/                    # Additional documentation
```

## Prerequisites

- PHP 8.2 or higher
- Composer 2.x
- Node.js 18 or higher & npm 9+
- MySQL (or any supported database)

## Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/Shahrokh1383/glassdash-panel.git
cd glassdash-panel
```

### 2. Backend setup

```bash
cd back-end
composer install
cp .env.example .env
```

Edit the `.env` file to match your environment. The default configuration expects a MySQL database named `glass_dash_panel`. Make sure to create it before proceeding.

```bash
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
```

> The `--seed` flag is mandatory – it populates the database with all fake data (users, orders, page views, etc.). Without it, the panel will appear empty.

### 3. Frontend setup

Open a new terminal:

```bash
cd glassdash-panel/front-end
npm install
```

## Running the Application

1. Start the Laravel development server (inside `back-end` folder):
   ```bash
   php artisan serve
   ```

2. Start the Vite development server (inside `front-end` folder):
   ```bash
   npm run dev
   ```

3. Open your browser and navigate to the URL provided by Vite (usually `http://localhost:5173`).

Optionally, from the `back-end` folder, you can run `composer run dev` to start the server, queue listener, and Vite concurrently.

## Seeding & Fake Data

Because GlassDash is a practice project, all data is artificial.  
Running `php artisan migrate --seed` will:

- Create hundreds of users with random roles (Administrator, Moderator, Editor, User).
- Generate orders, products, page views, and activity logs.
- Fill the analytics tables with realistic browsing data (devices, browsers, countries, referrers).

To reset and re‑seed the database:
```bash
php artisan migrate:fresh --seed
```

## Role‑Based Access Control

| Role            | Can Login | Access Level                                                         |
|-----------------|-----------|----------------------------------------------------------------------|
| Administrator   | Yes       | Full access – all pages, user CRUD, system settings.                 |
| Moderator       | Yes       | Dashboard, analytics, users view/edit, profile settings. Cannot delete users. |
| Editor          | Yes       | Dashboard, analytics, profile settings. Cannot access user management. |
| User            | No        | Cannot log into admin panel (intended for front‑end customers).      |

An administrator can change any user’s role from the Users page.

## Authentication Flow

1. **Standard Login** – Email + password. If 2FA is enabled, the user must provide a 6‑digit TOTP code or a recovery code.
2. **Register** – Creates an account with the User role (no admin access).
3. **Forgot / Reset Password** – Mock email flow; the reset link is displayed in the backend logs (for demo purposes).
4. **Social Login (Mocked)** – OAuth buttons on the login page simulate a third‑party login. The system uses a mock provider to authenticate without real external services.
5. **Two‑Factor Authentication** – Enable from Settings > Security. A QR code (or text secret) is shown. After verifying with a 6‑digit code, the user receives recovery codes. Every subsequent login will challenge for 2FA.

## Key Pages & Features

### Dashboard (/dashboard)
- Stat cards: Total Revenue, Active Users, Total Orders, Conversion Rate.
- Revenue chart: Bar chart (Chart.js) with period tabs.
- Recent transactions: Latest orders with status badges.
- Activity logs: Latest actions performed by users.
- New users list: Four most recent registrations.
- Recent activity: Aggregated activity feed.

### Analytics (/analytics)
- Traffic overview: Line/area chart for page views over time.
- Key metrics: Unique visitors, bounce rate, average session duration.
- Top pages: Most visited pages table.
- Device distribution: Donut chart (desktop, mobile, tablet).
- Browser breakdown: Browser usage chart.
- Countries: Traffic by country (chart/list).
- Traffic sources: Direct, referral, social chart.

### Users (/users)
- User stats cards: Total Users, Active Now, New Today, Premium Users (administrators count as premium in this mock).
- Users table: Searchable, sortable list with avatar, name, email, role, status.
- CRUD operations: Administrators can create, edit, and delete users via a modal form.

### Profile & Settings (/settings)
- Profile tab: Edit name, email, bio; upload or remove avatar.
- Security tab: Enable/disable 2FA, view QR code, generate recovery codes, view and revoke active sessions.

## Environment Variables

Below are the essential variables used in the `.env` file for the backend. Adjust them according to your local setup.

```env
APP_NAME=GlassDash
APP_ENV=local
APP_KEY=           # generated via php artisan key:generate
APP_DEBUG=true
APP_URL=http://localhost:8000

# Database (MySQL)
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=glass_dash_panel
DB_USERNAME=root
DB_PASSWORD=

# Session & Queue (database driver)
SESSION_DRIVER=database
QUEUE_CONNECTION=database

# Mail (logged for demo)
MAIL_MAILER=log

# Sanctum SPA authentication
SANCTUM_STATEFUL_DOMAINS=localhost:5173
FRONTEND_URL=http://localhost:5173
```

No real mail service is required; all emails are written to the Laravel log file.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.