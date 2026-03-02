# CLAUDE.md - Backend

This file provides guidance to Claude Code when working with the backend codebase at `/home/gotti/Desktop/final defense./backend`.

## Project Overview

This is a **TCF/TEF French Language Learning Platform** backend built with Node.js, TypeScript, Express, and Prisma ORM. It features AI-powered tutoring, voice simulations, live video sessions, and comprehensive test management.

**Architecture Pattern:** Clean Architecture with 4 layers:
- **Interface Layer** (routes, controllers, middleware, events)
- **Domain Layer** (use-cases/services, empty entities/repositories folders)
- **Infrastructure Layer** (Prisma, Redis)
- **Shared Layer** (utilities, types, errors)

## Tech Stack

| Component | Technology |
|-----------|------------|
| Runtime | Node.js 18+ |
| Language | TypeScript 5+ |
| Framework | Express.js 4.x |
| ORM | Prisma 5.x |
| Database | PostgreSQL (Neon/Aiven) |
| Cache | Redis (ioredis) |
| Real-Time | Socket.IO 4.x + Redis Adapter |
| WebSockets | Pusher |
| Documentation | Swagger/OpenAPI |

## Key External Integrations

**AI Services:**
- **Mistral AI** - Primary for question/content generation (`mistralApiManager.ts`)
- **Google Gemini** - AI chat assistant
- **OpenAI/Azure** - Content generation
- **Deepgram** - Speech-to-text
- **VAPI** - Voice AI for simulations (158K line service)

**Communication:**
- **Agora** - Video/audio streaming, RTC tokens
- **Pusher** - Real-time events
- **Twilio** - SMS notifications
- **Firebase Admin** - Google OAuth verification

**Storage & Payment:**
- **Cloudinary** - File/image/video storage
- **Stripe** - Payments and subscriptions
- **Supabase** - Alternative auth/database

## Development Commands

```bash
# Install dependencies (run from backend/)
npm install

# Development with hot reload
npm run dev

# Development with specific environment
npm run dev:local      # NODE_ENV=local
npm run dev:staging    # NODE_ENV=development

# Build for production
npm run build          # Compiles to dist/, resolves path aliases

# Start production server
npm start              # Runs node dist/server.js

# Database operations
npm run db:migrate     # Run migrations (prisma migrate dev)
npm run db:generate    # Generate Prisma client
npm run db:seed        # Run seeders
npm run db:reset       # Reset database (destructive)
npm run db:push        # Push schema changes
npm run db:pull        # Pull schema from database
npm run db:studio      # Open Prisma Studio GUI

# Linting
npm run lint           # Check for issues
npm run lint:fix       # Auto-fix issues
```

## Project Structure

```
backend/
├── src/
│   ├── config/              # Configuration files
│   │   ├── environment.ts   # Env var validation
│   │   ├── database.ts      # Database health checks
│   │   ├── redis.ts         # Redis client config (9.4K lines)
│   │   └── swagger.ts       # OpenAPI docs config
│   │
│   ├── domain/
│   │   ├── entities/        # EMPTY - Prisma models used as entities
│   │   ├── repositories/    # EMPTY - Prisma client used directly
│   │   └── use-cases/       # 73 service classes (business logic)
│   │       ├── AuthService.ts
│   │       ├── AiService.ts (153K lines - main AI)
│   │       ├── VapiService.ts (158K lines - voice AI)
│   │       ├── TestService.ts (75K lines)
│   │       ├── AdminService.ts (64K lines)
│   │       ├── UserService.ts, CourseService.ts
│   │       └── ... (see full list below)
│   │
│   ├── infrastructure/
│   │   └── prisma/
│   │       ├── connection.ts    # Prisma client with pooling
│   │       └── *.sql            # Raw SQL schemas
│   │
│   ├── interfaces/
│   │   ├── http/
│   │   │   ├── routes/          # 42 route files
│   │   │   │   ├── auth.ts, users.ts, courses.ts
│   │   │   │   ├── tests.ts, liveSessions.ts
│   │   │   │   ├── payments.ts, admin.ts, manager.ts
│   │   │   │   ├── aiChat.ts, voiceSimulation.ts
│   │   │   │   └── ... (see full list below)
│   │   │   ├── controllers/     # 24 controllers
│   │   │   └── middleware/
│   │   │       ├── auth.ts              # JWT verification
│   │   │       ├── errorHandler.ts      # Global error handling
│   │   │       ├── productionRateLimiter.ts  # Tiered rate limits
│   │   │       └── validation.ts        # Joi validation
│   │   └── events/
│   │       └── handlers/        # EMPTY - handlers in services
│   │
│   ├── shared/
│   │   ├── errors/              # Custom error classes
│   │   ├── types/               # TypeScript types
│   │   ├── utils/               # Utilities including mistralApiManager.ts
│   │   └── logger.ts            # Winston logger
│   │
│   ├── server.ts                # Main entry point (15K lines)
│   └── tests/                   # Manual test scripts
│
├── prisma/
│   ├── schema.prisma            # 50+ models, 1,426 lines
│   └── migrations/              # Database migrations
│
├── scripts/                     # Deployment & utility scripts
├── render.yaml                  # Render.com deployment config
├── vercel.json                  # Vercel serverless config
└── package.json
```

## Path Aliases (tsconfig.json)

Always use these aliases instead of relative paths:

| Alias | Points To |
|-------|-----------|
| `@config/*` | `src/config/*` |
| `@domain/*` | `src/domain/*` |
| `@infrastructure/*` | `src/infrastructure/*` |
| `@interfaces/*` | `src/interfaces/*` |
| `@shared/*` | `src/shared/*` |

Example: `import { logger } from '@shared/logger'` NOT `import { logger } from '../../../shared/logger'`

## Critical Domain Services

| Service | Size | Purpose |
|---------|------|---------|
| `AiService.ts` | 153K | Core AI with Mistral integration |
| `VapiService.ts` | 158K | Voice AI assistant & simulations |
| `TestService.ts` | 75K | Test creation, management, attempts |
| `AdminService.ts` | 64K | Admin panel operations |
| `VoiceSimulationService.ts` | 95K | Voice practice simulations |
| `ImmigrationSimulationService.ts` | 86K | Immigration interview sim |
| `AuthService.ts` | 35K | JWT auth, Google OAuth |
| `EmailService.ts` | 92K | SMTP/Twilio email templates |
| `AiEvaluationService.ts` | 35K | AI-powered test evaluation |
| `UserService.ts` | 26K | User CRUD operations |

## Key Routes (42 total)

| Route File | Purpose |
|------------|---------|
| `auth.ts` | Login, register, refresh, Google OAuth |
| `users.ts` | User CRUD, profile management |
| `courses.ts` | Course content, lessons |
| `tests.ts` | Tests, questions, attempts |
| `liveSessions.ts` | Live classes, scheduling |
| `payments.ts` | Stripe payments, webhooks |
| `subscriptions.ts` | Subscription management |
| `admin.ts` | Admin operations |
| `manager.ts` | Manager operations |
| `aiChat.ts` | AI chat endpoints |
| `voiceSimulation.ts` | Voice practice sessions |
| `immigrationSimulation.ts` | Immigration interviews |
| `messages.ts` | User messaging |
| `search.ts` | Global search |
| `upload.ts` | File uploads to Cloudinary |

## Database Schema (Prisma)

**50+ models** in `prisma/schema.prisma`:

**Core Entities:**
- `User` (66 fields) - Main user entity
- `Message` - User-to-user messaging
- `Course` / `CourseLesson` / `CourseEnrollment` - Learning content
- `Test` / `TestQuestion` / `TestAttempt` - Assessment system

**Live Features:**
- `LiveSession` / `LiveSessionParticipant` - Video classes
- `ChatSession` / `ChatMessage` - AI chat history

**Simulations:**
- `VoiceSimulation` - Voice practice sessions
- `ImmigrationSimulation` - Immigration interviews
- `AIFeedback` - AI-generated feedback

**VAPI Integration:**
- `VapiCall` / `VapiTranscript` / `VapiActiveSession`

**Key Enums:**
```typescript
UserRole: STUDENT | JUNIOR_MANAGER | SENIOR_MANAGER | ADMIN
UserStatus: ACTIVE | INACTIVE | SUSPENDED | PENDING
SubscriptionTier: FREE | ESSENTIAL | PREMIUM | PRO
CourseLevel: A1 | A2 | B1 | B2 | C1 | C2
LiveSessionStatus: SCHEDULED | LIVE | COMPLETED | CANCELLED
```

## Authentication Flow

1. **JWT Access Tokens** - Short-lived (configurable expiry)
2. **Refresh Tokens** - Long-lived, stored in database
3. **Google OAuth** - Verified via Firebase Admin SDK
4. **Middleware:** `auth.ts` middleware validates tokens, attaches `req.user`

**Role-Based Access Control (RBAC):**
```typescript
// Middleware usage
router.get('/admin-only', authenticate, authorize(['ADMIN']), handler);
router.get('/managers', authenticate, authorize(['ADMIN', 'SENIOR_MANAGER']), handler);
```

## Real-Time Features

**Socket.IO** (`RealTimeMessagingService.ts`):
- Redis adapter for horizontal scaling
- Room-based messaging
- Typing indicators
- Message status (delivered/read)
- Presence tracking (online/offline)
- Video call signaling

**Key Events:**
```typescript
// Client -> Server
'join-room', 'leave-room', 'send-message'
'typing-start', 'typing-stop'
'message-status-update'
'video-call-join', 'video-call-signal'

// Server -> Client
'message-received', 'typing-indicator'
'presence-update', 'video-call-incoming'
```

## Rate Limiting

**Production (tiered):**
- General: 1,000 req/15min
- Auth: 100 req/15min
- Sensitive (password reset): 10 req/15min
- Upload: 50 req/15min
- AI Chat: 100 req/15min

**Development:**
- 10,000 req/15min (very permissive)

## Environment Variables

Critical env vars (see `.env.local` for full list):

```bash
# Server
PORT=3003
NODE_ENV=development

# Database
DATABASE_URL="postgresql://user:pass@host/db?sslmode=require"

# JWT
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret
JWT_EXPIRES_IN=24h

# AI Services
OPENAI_API_KEY=
GEMINI_API_KEY=
MISTRAL_API_KEY=
DEEPGRAM_API_KEY=
VAPI_API_KEY=
VAPI_ASSISTANT_ID=
VAPI_PHONE_NUMBER_ID=

# Voice/Video
AGORA_APP_ID=
AGORA_APP_CERTIFICATE=
AGORA_CUSTOMER_KEY=
AGORA_CUSTOMER_SECRET=

# Communication
PUSHER_APP_ID=
PUSHER_KEY=
PUSHER_SECRET=
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=

# Storage
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Payment
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PUBLISHABLE_KEY=

# Redis
REDIS_URL="redis://localhost:6379"

# Email
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=

# Firebase (for Google Auth)
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=
```

## Error Handling Pattern

**Service Layer:**
```typescript
import { AppError } from '@shared/errors/AppError';

if (!user) {
  throw new AppError('User not found', 404, 'USER_NOT_FOUND');
}
```

**Global Handler** (`errorHandler.ts`) catches all errors and formats responses.

## AI Integration Pattern

The `mistralApiManager.ts` utility manages Mistral AI calls:

```typescript
import { callMistral } from '@shared/utils/mistralApiManager';

const response = await callMistral({
  model: 'mistral-large-latest',
  messages: [{ role: 'user', content: prompt }],
  temperature: 0.7,
});
```

**Graceful Degradation:** All AI services fall back gracefully if APIs are unavailable.

## Testing

```bash
# Manual test scripts (run with ts-node)
npx ts-node src/tests/test-emails-simple.ts
npx ts-node src/tests/test-all-emails.ts
npx ts-node src/tests/test-token-validation.ts
```

**No formal test framework** (Jest/Mocha) is currently configured.

## Deployment

**Primary:** Render.com (`render.yaml`)
- Service: `backendaura`
- Region: Oregon
- Build: `npm run build`
- Start: `npm start`

**Secondary:** Vercel (`vercel.json`)
- Serverless configuration
- Max duration: 30s

## Important Notes

1. **Prisma as Entities:** The `domain/entities/` folder is empty - Prisma models serve as entities throughout the codebase.

2. **Service Pattern:** Business logic lives in `domain/use-cases/` services. Controllers are thin and delegate to services.

3. **Database Access:** Services access Prisma directly via `import { prisma } from '@infrastructure/prisma/connection'`

4. **Large Files:** Some services are very large (150K+ lines). Be careful when modifying.

5. **Graceful Degradation:** External services (AI, email, SMS) are designed to fail gracefully - the app works even if they're down.

6. **TypeScript Strict:** `strict: false` in tsconfig - codebase uses relaxed type checking.

7. **Path Aliases:** Always use path aliases. The build process (`tsc-alias`) resolves them.

8. **Redis Required:** Redis is required for Socket.IO adapter and real-time features.

9. **Database Migrations:** Always run `npm run db:migrate` after pulling schema changes. Never modify migration files manually.

10. **AI Voice Flow:** Voice simulations use VAPI service which handles the complex voice AI orchestration. Don't modify unless you understand VAPI's API.
