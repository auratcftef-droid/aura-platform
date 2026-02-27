# Admin Section - Deep Dive Analysis

## 🎯 Overview
The Admin Section is the **control center** for the platform, allowing administrators to manage users, content (courses, tests), subscriptions, and view analytics.

## 📍 Admin Pages & Features

### 1. Admin Dashboard (`/admin`)
**Frontend**:
- **File**: `frontend/app/admin/page.tsx`
- **Layout**: `frontend/app/admin/layout.tsx` (Sidebar navigation, Auth check, Theme/Lang toggle).
- **Features**:
  - **Stats Overview**: Online Users, Total Users, Available Courses, Success Rate.
  - **Real-time Status**: System operational status and last update time.
  - **Recent Activity**: Live feed of user actions (logins, registrations, payments).
  - **Quick Actions**: Shortcuts to create content, manage managers, view stats.
  - **Debug Panel**: Hidden panel for developers to test API endpoints and view raw data.

**Backend**:
- **Routes**:
  - `GET /api/admin/dashboard`: Aggregates core stats and recent activities.
  - `GET /api/admin/users?limit=50`: Fetches users for "Online Users" list.
  - `GET /api/admin/system/health`: Checks database connection and system metrics.
  - `POST /api/auth/activity`: Updates user's last activity timestamp (ping).
- **Service**: `AdminService.getDashboardData`
  - Aggregates counts from `User`, `Course`, `Test`, `Payment` tables.
  - Calculates `successRate` from `TestAttempt` data.
  - Generates `recentActivities` from multiple sources (registrations, logins, payments).

---

### 2. User Management

#### A. Users List (`/admin/users`)
**Frontend**:
- **File**: `frontend/app/admin/users/page.tsx`
- **Features**:
  - **Unified View**: Lists all users (Students, Managers, Admins).
  - **Filtering**: Role, Subscription Tier, Status, Search.
  - **Quick Stats**: Online count, Premium count, Avg Score.
  - **Actions**: View Profile, Suspend/Activate account.

**Backend**:
- **Route**: `GET /api/admin/users`
- **Controller**: `AdminController.getAllUsers`
- **Service**: `AdminService.getAllUsers`
  - Supports pagination and complex filtering (Prisma `where` clauses).
  - Returns user counts for enrollments and test attempts.

#### B. Students Management (`/admin/students`)
**Frontend**:
- **File**: `frontend/app/admin/students/page.tsx`
- **Features**:
  - **Student-Specific View**: Focused on learning progress.
  - **Metrics**: Level (A1-C2), Progress %, Enrollments, TCF Eligibility.
  - **Communication**: Direct messaging integration via `MessageIcon`.
  - **Actions**: Edit, Delete, View Profile.

**Backend**:
- **Route**: `GET /api/admin/users?role=STUDENT`
- **Logic**: Reuses the main users endpoint but filters for students and transforms data to include learning specific metrics (progress, level).

#### C. Managers Management (`/admin/managers`)
**Frontend**:
- **File**: `frontend/app/admin/managers/page.tsx`
- **Behavior**: Currently redirects to `/admin/create-manager`.
- **Note**: Backend supports `GET /api/admin/managers` but frontend implementation seems to prioritize creation or is a work in progress.

---

### 3. Content Management (`/admin/content`)
**Frontend**:
- **File**: `frontend/app/admin/content/page.tsx` (Wraps `ManagerContentPage`).
- **Component**: `frontend/app/manager/content/page.tsx`.
- **Features**:
  - **Unified Dashboard**: Shared UI for Admins and Managers.
  - **Tabs**: Courses, Tests, Videos, Simulations.
  - **Quick Actions**: Create Course, Upload Video, Create Quiz, Create Simulation.
  - **Preview**: Modal for viewing video, PDF, text, and test questions.
  - **Stats**: Counts of published courses, tests, videos, simulations.

**Backend**:
- **Routes**: `frontend/src/routes/contentManagement.ts`
  - `POST /api/content/upload`: Handles file uploads (Cloudinary) and metadata.
  - `GET /api/content/management`: Fetches all content (Courses + Tests) for admin view.
  - `PUT /api/content/:id/publish`: Toggles `isPublished` status (Admin/Senior Manager only).
- **Service**: `ContentManagementService`
  - **Uploads**: Validates permissions (Junior Managers restricted to A1-B1), uploads to Cloudinary, creates DB records.
  - **AI Analysis**: Mock implementation to extract topics and suggest questions from uploaded files.
  - **Data Model**: Maps `NOTE`/`VIDEO` to `Course` table and `TEST`/`SIMULATION` to `Test` table.

---

### 4. Analytics & Reporting (`/admin/analytics`)
**Frontend**:
- **File**: `frontend/app/admin/analytics/page.tsx`
- **Features**:
  - **Financial Dashboard**: Total Revenue, Transactions, Avg Order Value.
  - **Visualizations**: Revenue trends (Line), Payment methods (Pie), Subscription distribution (Bar).
  - **Tabs**: Payments, Revenue, Subscriptions, Geography.
  - **Data Export**: Export functionality (mocked).

**Backend**:
- **Route**: `GET /api/admin/analytics`
- **Service**: `AdminService.getAnalytics`
  - Aggregates data from `Payment` (revenue), `Subscription` (counts), and `AnalyticsEvent` (usage).
  - Returns structured data for charts and tables.

#### 5. Platform Settings (`/admin/settings`)
**Frontend**:
- **File**: `frontend/app/admin/settings/page.tsx`
- **Categories**: General, Users, Content, Billing, Notifications, Security, System.
- **Features**: Configuration for site name, maintenance mode, password policies, file upload limits, etc.

**Backend**:
- **Route**: `GET/PUT /api/admin/settings`
- **Service**: `SettingsService`
  - **Current State**: Uses in-memory mock data (`defaultAdminSettings`). **Does not yet persist to database.**

---

### 6. Live Sessions Management (`/admin/live-sessions`)
**Frontend**:
- **File**: `frontend/app/admin/live-sessions/page.tsx`
- **Features**:
  - **Session Management**: Create, Edit, Delete sessions.
  - **One-on-One**: Special interface for Pro+ private sessions.
  - **Status Control**: Start/Stop sessions, view participant counts.
  - **Integration**: Redirects to `/live-session/[id]` (Agora-based video).

**Backend**:
- **Routes**: `frontend/src/routes/liveSessions.ts`
- **Controller**: `LiveSessionController`
- **Key Endpoints**:
  - `POST /api/live-sessions`: Create session (Manager/Admin).
  - `PUT /api/live-sessions/:id/status`: Update status (SCHEDULED -> LIVE -> COMPLETED).
  - `GET /api/live-sessions/created`: Fetch sessions created by the current user.

---

### 7. Marketplace & Reviews (`/admin/marketplace`)
**Frontend**:
- **File**: `frontend/app/admin/marketplace/page.tsx` (Wraps `ManagerMarketplacePage`).
- **Features**:
  - **Tutor Dashboard**: View pending review requests from students.
  - **Feedback Interface**: Provide manual scoring and feedback on student submissions.

**Backend**:
- **Routes**: `frontend/src/routes/marketplace.ts`
- **Logic**:
  - **Tutor Listing**: `GET /api/marketplace/tutors` (Lists Admins/Managers as tutors).
  - **Review Requests**: `POST /api/marketplace/review-requests` (Pro+ students request review).
  - **Tutor Response**: `POST /api/marketplace/tutor-response` (Updates `AIFeedback` record with human score).





