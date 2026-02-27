# Student Section - Deep Dive Analysis

## 🎯 Overview
The Student Section is the **primary learning interface** for students preparing for TCF/TEF exams. It provides comprehensive learning tools, progress tracking, and personalized assistance.

---

## 📍 Student Pages & Features

### 1. **Home/Dashboard** (`/home`)
**Purpose**: Personalized learning dashboard

**Features**:
- Personalized greeting (AI-generated)
- Learning progress snapshot
- Course explorer
- Recommended courses
- Live session banner
- Quick access to tests
- AI assistant
- Motivational messages

**Components**:
- `PersonalizedGreeting` - AI-generated greeting
- `SmartDashboard` - Analytics overview
- `EnhancedHero` - Call-to-action section
- `Snapshot` - Progress summary
- `CourseExplorer` - Course recommendations
- `TestsPanel` - Available tests
- `LiveSessions` - Upcoming sessions
- `Upsell` - Premium features

**Backend Integration**:
- `GET /api/home/dashboard` - Dashboard data
- `GET /api/home/recommendations` - Course recommendations
- `GET /api/home/progress` - Learning progress
- `GET /api/ai/greeting` - AI greeting
- `GET /api/ai/motivation` - Motivational message

---

### 2. **Course Catalog** (`/cours`)
**Purpose**: Browse and enroll in courses

**Features**:
- Course grid/list view
- Filtering (category, level, duration, tier)
- Search functionality
- Course preview
- Enrollment button
- Progress indicator
- Rating display
- Favorites system

**Filters Available**:
- Level (A1, A2, B1, B2, C1, C2)
- Category (Grammar, Vocabulary, Listening, Speaking, etc.)
- Duration (5 min, 10 min, 20 min, etc.)
- Subscription tier (FREE, ESSENTIAL, PREMIUM, PRO)
- Rating (1-5 stars)

**Backend Integration**:
- `GET /api/courses` - List courses
- `GET /api/courses/:id` - Course details
- `POST /api/courses/:id/enroll` - Enroll in course
- `GET /api/courses/:id/content` - Course content
- `GET /api/favorites` - Favorite courses

---

### 3. **Course Details** (`/cours/[id]`)
**Purpose**: View course content and progress

**Features**:
- Course overview
- Video/PDF content viewer
- Progress tracking
- Lesson list
- Comments section
- Like/share functionality
- Related courses
- Enrollment status

**Content Types**:
- Video lessons
- PDF materials
- Interactive exercises
- Downloadable resources

**Backend Integration**:
- `GET /api/courses/:id` - Course details
- `GET /api/course-content/:id` - Content
- `GET /api/comments?courseId=:id` - Comments
- `POST /api/comments` - Add comment
- `POST /api/likes` - Like course

---

### 4. **Tests** (`/tests`)
**Purpose**: Take and manage tests

**Features**:
- Test catalog
- Test filtering
- Test history
- Results tracking
- Performance analytics
- Certificate download
- Test retake

**Test Types**:
- TCF simulations
- TEF simulations
- Practice tests
- Diagnostic assessments
- Level assessments

**Backend Integration**:
- `GET /api/tests` - List tests
- `GET /api/tests/:id` - Test details
- `POST /api/tests/:id/start` - Start test
- `POST /api/tests/submit` - Submit answers
- `GET /api/tests/:id/results` - Test results

---

### 5. **Test Taking** (`/tests/take/[id]`)
**Purpose**: Interactive test interface

**Features**:
- Two-panel layout (questions + answers)
- Timer
- Progress indicator
- Question navigation
- Answer review
- Submit button
- Auto-save

**Question Types**:
- Multiple choice
- Fill-in-the-blank
- Listening comprehension
- Writing exercises
- Matching

**Backend Integration**:
- `POST /api/tests/:id/start` - Initialize test
- `POST /api/tests/submit` - Submit answers
- `GET /api/tests/:id/questions` - Get questions

---

### 6. **Test Results** (`/tests/results/[id]`)
**Purpose**: View test performance

**Features**:
- Score display
- Performance breakdown
- Correct/incorrect answers
- Time analysis
- Recommendations
- Certificate (if passed)
- Retake option

**Metrics Shown**:
- Overall score
- Percentage
- Time spent
- Correct answers count
- Incorrect answers count
- Skipped questions
- Performance by section

**Backend Integration**:
- `GET /api/tests/:id/results` - Test results
- `GET /api/certificates/:id` - Certificate

---

### 7. **Live Sessions** (`/live`)
**Purpose**: Join live instructor sessions

**Features**:
- Session calendar
- Session details
- Registration
- Join button
- Participant list
- Chat during session
- Recording access

**Backend Integration**:
- `GET /api/live-sessions` - List sessions
- `GET /api/live-sessions/:id` - Session details
- `POST /api/live-sessions/:id/register` - Register
- `GET /api/live-sessions/:id/participants` - Participants

---

### 8. **AI Chat** (`/ai-chat`)
**Purpose**: Chat with AI tutor

**Features**:
- Real-time chat
- Conversation history
- Quick suggestions
- Multi-language support
- Context awareness
- Source attribution

**Backend Integration**:
- `POST /api/ai-chat/send-message` - Send message
- `GET /api/ai-chat/history` - Chat history
- `GET /api/ai-chat/suggestions` - Quick suggestions

---

### 9. **Voice Simulation** (`/simulation-vocale`)
**Purpose**: Practice oral interviews

**Features**:
- Voice preference selection
- Booking system
- Voice session
- Performance scoring
- Detailed feedback
- Results tracking

**Backend Integration**:
- `POST /api/voice-simulation/book` - Book session
- `POST /api/voice-simulation/start` - Start session
- `GET /api/voice-simulation/results/:id` - Results

---

### 10. **Immigration Simulation** (`/immigration-simulations`)
**Purpose**: Practice immigration interviews

**Features**:
- Country selection
- Immigration type selection
- Personal info input
- AI-generated questions
- Response submission
- Analysis and feedback
- Report generation

**Backend Integration**:
- `POST /api/immigration-simulation/create` - Create session
- `POST /api/immigration-simulation/submit-response` - Submit response
- `GET /api/immigration-simulation/report/:id` - Get report

---

### 11. **TCF/TEF Simulation** (`/tcf-tef-simulation`)
**Purpose**: Full exam simulation

**Features**:
- Complete exam experience
- Real timing
- All question types
- Realistic conditions
- Detailed results
- Performance analysis

**Backend Integration**:
- `POST /api/simulations` - Create simulation
- `POST /api/simulations/:id/submit` - Submit simulation
- `GET /api/simulations/:id/results` - Results

---

### 12. **Profile** (`/profil`)
**Purpose**: Manage user profile

**Features**:
- Personal information
- Avatar upload
- Preferences
- Learning goals
- Privacy settings
- Account security

**Backend Integration**:
- `GET /api/users/:id` - User profile
- `PUT /api/users/:id` - Update profile
- `POST /api/users/:id/avatar` - Upload avatar

---

### 13. **Favorites** (`/favoris`)
**Purpose**: Manage favorite courses/tests

**Features**:
- Favorite list
- Quick access
- Remove from favorites
- Filter favorites

**Backend Integration**:
- `GET /api/favorites` - List favorites
- `POST /api/favorites` - Add favorite
- `DELETE /api/favorites/:id` - Remove favorite

---

### 14. **Notifications** (`/notifications`)
**Purpose**: View notifications

**Features**:
- Notification list
- Mark as read
- Delete notifications
- Notification preferences

**Backend Integration**:
- `GET /api/notifications` - List notifications
- `PUT /api/notifications/:id/read` - Mark as read

---

### 15. **Messages** (`/messages`)
**Purpose**: User messaging

**Features**:
- Message inbox
- Send messages
- Message threads
- Attachments

**Backend Integration**:
- `GET /api/messages` - List messages
- `POST /api/messages` - Send message
- `GET /api/messages/:id` - Message thread

---

### 16. **Settings** (`/settings`)
**Purpose**: User settings

**Features**:
- Account settings
- Notification preferences
- Privacy settings
- Language preference
- Theme preference

**Backend Integration**:
- `GET /api/settings` - Get settings
- `PUT /api/settings` - Update settings

---

## 📊 Student Dashboard Metrics

- Total courses enrolled
- Courses completed
- Tests taken
- Average test score
- Current level
- Learning streak
- Achievements unlocked
- Time spent learning

---

## 🔌 Key Student API Endpoints

```
GET    /api/home/dashboard
GET    /api/courses
GET    /api/courses/:id
POST   /api/courses/:id/enroll
GET    /api/tests
POST   /api/tests/:id/start
POST   /api/tests/submit
GET    /api/tests/:id/results
GET    /api/live-sessions
POST   /api/live-sessions/:id/register
POST   /api/ai-chat/send-message
GET    /api/favorites
POST   /api/favorites
GET    /api/notifications
GET    /api/messages
POST   /api/messages
```

---

**Status**: ✅ STUDENT SECTION FULLY DOCUMENTED


## 🔐 Authentication & Entry Analysis

### 1. Login (`/app/connexion`)
**Frontend**:
- **File**: `frontend/app/connexion/page.tsx`
- **Logic**:
  - Uses `useAuth` context for state management.
  - Calls `authService.login(email, password)`.
  - Handles Google Login via `signInWithGoogle`.
  - Sets `hasAccount` cookie for user tracking.
  - Redirects based on role (Student -> `/home`, Admin -> `/admin`).

**Backend**:
- **Route**: `POST /api/auth/login` (`auth.ts`)
- **Controller**: `AuthController.login` (`authController.ts`)
  - Validates request body.
  - Calls `AuthService.login`.
  - Sets `accessToken` (24h) and `refreshToken` (7d) as **HTTP-only cookies**.
- **Service**: `AuthService.login` (`authService.ts`)
  - Verifies email exists.
  - Checks user status (Active/Suspended).
  - Verifies password hash (`PasswordService.verifyPassword`).
  - Updates `lastLoginAt`.
  - Generates JWT tokens.

### 2. Registration (`/app/inscription`)
**Frontend**:
- **File**: `frontend/app/inscription/page.tsx`
- **Logic**:
  - Validates password strength (length, case, number, special char).
  - Calls `useAuth.register(data)`.
  - Auto-logs in after successful registration.

**Backend**:
- **Route**: `POST /api/auth/register`
- **Controller**: `AuthController.register`
- **Service**: `AuthService.register`
  - Checks for existing email.
  - Hashes password (`PasswordService.hashPassword`).
  - Creates user with `STUDENT` role and `FREE` tier.
  - Generates initial tokens.

### 3. Security Features
- **Rate Limiting**: Implemented in `server.ts` (different limits for dev/prod).
- **Token Storage**: HTTP-only cookies (secure in production).
- **Password Hashing**: Uses `bcrypt` (implied by `PasswordService`).
- **Social Auth**: Google, Apple, Facebook supported (mocked/implemented in service).


## 📚 Core Learning Analysis

### 1. Course Catalog (`/app/cours`)
**Frontend**:
- **File**: `frontend/app/cours/page.tsx`
- **Features**:
  - **Filtering**: By Type (Grammar, Listening, etc.), Level (A1-C2), and Search Term.
  - **Access Control**: Checks `user.subscriptionTier` against course requirements.
  - **Enrollment**: One-click enrollment via `handleEnrollAndSelect`.
  - **Favorites**: Toggle favorites via `handleToggleFavorite`.
  - **Hero Section**: Dynamic background images changing every 24h.

**Backend**:
- **Route**: `GET /api/courses` (`courses.ts`)
- **Controller**: `CourseController.getCourses`
- **Service**: `CourseService.getCourses`
  - Supports pagination (`page`, `limit`).
  - Filters by `category`, `level`, `search`.
  - Returns `hasAccess` flag based on user's subscription.

### 2. Course Details & Player (`/app/cours/[id]`)
**Frontend**:
- **File**: `frontend/app/cours/[id]/page.tsx`
- **Features**:
  - **Video Player**: Custom player with resolution switching (Auto, 1080p, 720p, etc.), playback speed, and fullscreen.
  - **Transcription**: Fetches and displays interactive transcriptions with timestamps.
  - **AI Assistant**: "Ask AI" feature for context-aware help (mocked/implemented).
  - **Progress Tracking**: Tracks video progress and lesson completion.
  - **Suggested Content**: Shows similar courses based on category/level.

**Backend**:
- **Route**: `GET /api/courses/:id`
- **Controller**: `CourseController.getCourseById`
- **Service**: `CourseService.getCourseById`
  - Returns full course details including lessons and modules.
  - Checks user access rights.
- **Transcription**: `POST /api/transcription` (implied) for generating/fetching transcripts.


## 📝 Testing & Simulations Analysis

### 1. Level Assessment (`/app/test-niveau`)
**Frontend**:
- **File**: `frontend/app/test-niveau/page.tsx`
- **Features**:
  - **Current Level Display**: Shows current level, confidence, strengths, and weaknesses.
  - **Plan Selection**: Essentiel (B1), Premium (B1-C2 + Cert), Pro (Unlimited + Immigration).
  - **Subscription Check**: Verifies user tier matches plan requirements.
  - **Free Attempts**: Tracks free simulation usage for non-paid users.

**Backend**:
- **Routes**:
  - `GET /api/simulations/level-history`: Fetches current assessment.
  - `GET /api/simulations/free-attempts/count`: Tracks free usage.

### 2. TCF/TEF Simulations (`/app/tcf-tef-simulation`)
**Frontend**:
- **File**: `frontend/app/tcf-tef-simulation/page.tsx`
- **Features**:
  - **Tabs**: "Épreuves" (Official Papers) vs "Simulations réelles" (Real Exam Mode).
  - **Filtering**: By Level (A1-C2) and Exam Type (TCF/TEF).
  - **Access Control**: Locks simulations based on subscription tier.
  - **Redirects**: `/app/tcf-simulation` redirects to `/immigration-simulations`.

**Backend**:
- **Route**: `GET /api/content-management/management?contentType=SIMULATION`
- **Logic**: Fetches simulations with metadata (duration, questions, difficulty).

### 3. Test Taking Engine (`/app/tests/take/[id]`)
**Frontend**:
- **File**: `frontend/app/tests/take/[testId]/page.tsx`
- **Features**:
  - **Bluebook Style UI**: Split pane for reading passages vs questions.
  - **Question Types**: Multiple Choice, True/False, Writing (Word count validation), Speaking (Audio recording).
  - **Timer**: Countdown with auto-submit.
  - **Media**: Audio/Video playback with "played once" restrictions.
  - **Tools**: Annotate, Mark for Review.

**Backend**:
- **Routes**:
  - `GET /api/tests/[id]`: Fetches test content.
  - `POST /api/tests/[id]/start`: Creates a test attempt.
  - `POST /api/tests/submit`: Submits answers and calculates score (or queues for manual review).


## 🤖 AI & Advanced Features Analysis

### 1. AI Chat (`/app/ai-chat`)
**Frontend**:
- **File**: `frontend/app/ai-chat/page.tsx`
- **Features**:
  - **Chat Interface**: WhatsApp-style UI with typing indicators.
  - **History**: Sidebar with conversation history and search.
  - **Context**: Sends user level and language context to AI.
  - **Limits**: Checks monthly message limits based on subscription.
  - **Persistence**: URL-based state (`?chatId=...`).

**Backend**:
- **Routes**:
  - `GET /api/ai-chat/history`: Fetches user's conversation list.
  - `GET /api/ai-chat/session/:id`: Fetches messages for a specific chat.
  - `POST /api/ai-chat/message`: Sends message to AI service (likely OpenAI/Anthropic wrapper).
  - `DELETE /api/ai-chat/session/:id`: Deletes a conversation.

### 2. Voice Simulation (`/app/simulation-vocale`)
**Frontend**:
- **File**: `frontend/app/simulation-vocale/page.tsx`
- **Features**:
  - **Vapi Integration**: Uses Vapi for real-time voice AI.
  - **Booking System**: "Auto" booking for immediate start or scheduled slots.
  - **Usage Tracking**: Visual progress bars for monthly limits (e.g., 2/month for some tiers).
  - **Stats**: Displays average scores, fluency, grammar, etc.
  - **Access**: Checks `FREE_WITH_ATTEMPTS` or Premium/Pro status.

**Backend**:
- **Routes**:
  - `GET /api/voice-simulation/history`: Fetches past simulations.
  - `GET /api/voice-simulation/monthly-count`: Checks usage limits.
  - `POST /api/voice-simulation/book`: Creates a new simulation session.
  - `GET /api/users/preferences/voice`: Fetches user's preferred AI voice.


## ⚙️ User Management & Settings Analysis

### 1. Profile Page (`/app/profil`)
**Frontend**:
- **File**: `frontend/app/profil/page.tsx`
- **Features**:
  - **Personal Info**: Edit name, bio, and profile picture.
  - **Stats Display**: Shows tests completed, average score, streak (placeholder), and study time.
  - **Subscription Management**: View current plan, history, upgrade/downgrade, and cancel.
  - **Preferences**: Toggle email notifications and daily goal reminders.

**Backend**:
- **Routes**:
  - `GET /api/users/profile`: Fetches user details.
  - `PUT /api/users/profile`: Updates user details and preferences.
  - `GET /api/subscriptions/active`: Fetches current subscription status.
  - `GET /api/subscriptions/history`: Fetches billing history.
  - `DELETE /api/subscriptions/:id`: Cancels a subscription.
  - `PUT /api/subscriptions/change`: Upgrades or downgrades plan.






