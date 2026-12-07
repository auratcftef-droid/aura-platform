# AURA Platform

AURA is a French-learning and exam-preparation platform focused on TCF/TEF study workflows. The system is split into a student application, manager application, administrator application, and TypeScript API backend. A shared package set provides reusable UI, client-side capabilities, and TypeScript types.

This repository is the **integration/superproject**. The four application repositories are Git submodules; their source code is not maintained as ordinary directories in this repository. The submodule pointers in this repository identify the revisions included here, and may not always match the current default branch heads of the linked repositories.

## Product scope evidenced in source

The student app contains public and authenticated learning experiences, course browsing and enrolment, tests and attempts, TCF/TEF simulations, voice and immigration simulation workflows, progress, subscriptions and payments, messaging, live sessions, notifications, and community content. Manager and admin apps provide role-oriented operational interfaces for students, content, sessions, analytics, and platform administration. The backend exposes corresponding API areas and persists application data using Prisma with PostgreSQL.

This describes source structure and declared integration points, not a guarantee that every flow is enabled in a deployed environment. External services require configuration, and availability depends on the relevant credentials and provider accounts.

## Architecture at a glance

```mermaid
flowchart LR
  S[Student Next.js app] -->|HTTP API / realtime clients| API[TypeScript Express backend]
  M[Manager Next.js app] -->|HTTP API / realtime clients| API
  A[Admin Next.js app] -->|HTTP API / realtime clients| API
  API --> DB[(PostgreSQL via Prisma)]
  API --> R[(Redis; configured/integrated)]
  API --> AI[AI and speech providers]
  API --> RTC[Realtime, voice and video providers]
  API --> EXT[Email, payments and media services]
  CORE[@aura/core, @aura/ui, @aura/types] -. shared by frontends .-> S
  CORE -.-> M
  CORE -.-> A
```

The diagram shows code-level integrations and dependency directions, not a deployed topology or a claim that every optional service is active.

## Repositories

| Repository | Responsibility | Details |
|---|---|---|
| [aura-platform](https://github.com/auratcftef-droid/aura-platform) | Superproject, submodule pointers, workspace scripts and shared packages | This README |
| [auratcf_student_frontend](https://github.com/auratcftef-droid/auratcf_student_frontend) | Student-facing Next.js application | [README](https://github.com/auratcftef-droid/auratcf_student_frontend#readme) |
| [auratcf_manager_frontend](https://github.com/auratcftef-droid/auratcf_manager_frontend) | Manager-facing Next.js application | [README](https://github.com/auratcftef-droid/auratcf_manager_frontend#readme) |
| [auratcf_admin_frontend](https://github.com/auratcftef-droid/auratcf_admin_frontend) | Administrator-facing Next.js application | [README](https://github.com/auratcftef-droid/auratcf_admin_frontend#readme) |
| [auratcftef_backend](https://github.com/auratcftef-droid/auratcftef_backend) | Express API, business services, persistence and integrations | [README](https://github.com/auratcftef-droid/auratcftef_backend#readme) |

## Technology overview

| Area | Source-backed technologies |
|---|---|
| Frontends | TypeScript, React 19, Next.js 16, Tailwind CSS, Radix UI-derived components |
| Shared frontend code | `packages/core`, `packages/ui`, `packages/types` workspaces |
| API | Node.js, TypeScript, Express |
| Persistence | PostgreSQL, Prisma ORM |
| Realtime and calls | Socket.IO, Pusher clients/services, Agora RTC and VAPI integrations appear in source/dependencies |
| AI and speech | Google Generative AI, Mistral, Azure OpenAI, OpenAI and speech-related SDK integrations appear in backend dependencies/services |
| Operations | Render backend configuration; Vercel configuration/deployment files in frontends |

Dependencies and source modules indicate integration capability; actual provider usage, deployed configuration, and production readiness depend on deployment environment and enabled flows.

## Repository layout

```text
.
├── .gitmodules                 # Four application/backend submodule definitions
├── package.json                # npm workspaces and convenience development scripts
├── packages/
│   ├── core/                   # Shared application components, hooks, contexts and services
│   ├── ui/                     # Shared UI primitives and components
│   └── types/                  # Shared TypeScript types
├── student-app                 # Student frontend submodule
├── manager-app                 # Manager frontend submodule
├── admin-app                   # Admin frontend submodule
├── backend                     # API backend submodule
├── cicd/                       # Platform start/deployment helper scripts
└── _docs/                      # Existing internal notes, investigations and legacy material
```

`_docs/` contains mixed historical notes, test utilities, vendored material and internal artifacts. It should not be assumed to be the canonical specification for current behavior. Treat application source, package manifests, schema, and deployment configuration as the primary evidence.

## Shared packages

- **`@aura/core`** exports reusable feature components, contexts, hooks, client services, API helpers, authentication helpers, messaging, files, learning, analytics, and live-session UI. See [`packages/core/src/index.ts`](packages/core/src/index.ts).
- **`@aura/ui`** contains reusable interface primitives and design components. See [`packages/ui/src/index.ts`](packages/ui/src/index.ts).
- **`@aura/types`** holds shared TypeScript contracts. See [`packages/types/src/index.ts`](packages/types/src/index.ts).

The student, manager and admin applications declare dependencies on these workspaces. This centralizes portions of the UI and client behavior, while each application retains its own routes, layouts, and role-specific screens.

## Backend and data model

The backend follows a layered TypeScript organization: HTTP routes and middleware under `src/interfaces/http`, controllers, business/use-case services under `src/domain/use-cases`, integration and infrastructure adapters under `src/infrastructure`, and configuration/shared utilities under `src/config` and `src/shared`. The exact level of separation varies by feature; this is a code organization description, not a claim of strict hexagonal boundaries everywhere.

The Prisma schema models user identities and roles, authentication tokens, courses, lessons, enrolments, tests and attempts, live sessions and participants, subscriptions and payments, notifications, progress, social posts, messaging, files, analytics, and simulations. See [`prisma/schema.prisma`](https://github.com/auratcftef-droid/auratcftef_backend/blob/main/prisma/schema.prisma) in the backend repository for the authoritative current schema.

## Representative workflows

### Learning and assessment

```mermaid
sequenceDiagram
  actor Learner
  participant Web as Student app
  participant API as Backend API
  participant DB as PostgreSQL
  Learner->>Web: Browse course or test
  Web->>API: Request catalog / content
  API->>DB: Read published items and access data
  DB-->>API: Records
  API-->>Web: Response
  Learner->>Web: Enrol, study or submit an attempt
  Web->>API: Authenticated mutation
  API->>DB: Persist enrolment, answers and progress
  API-->>Web: Result / updated state
```

The schema supports course enrolments and lesson progress as well as tests, attempts, questions and answer records. Specific grading, AI-feedback, and eligibility behavior belongs to the backend services and may vary by route.

### Live and simulation workflows

The model and service structure represent scheduled live sessions, participant attendance, reminders, voice simulation bookings/results, and immigration simulation records. Realtime media and AI providers are external dependencies; local use of these features requires valid environment configuration and provider setup.

## Local development

### Prerequisites

- Git with submodule support
- Node.js and npm versions compatible with the package manifests (backend declares Node.js 18+; frontend projects use Next.js/React)
- Access to the private submodule repositories if cloning from an account without public submodule access
- Backend environment configuration and a PostgreSQL database for API-backed workflows

### Clone and initialize

```bash
git clone --recurse-submodules https://github.com/auratcftef-droid/aura-platform.git
cd aura-platform
```

If already cloned without submodules:

```bash
git submodule update --init --recursive
```

The root `package.json` defines npm workspaces and scripts for individual services. Install dependencies from the root with `npm install`. The documented convenience commands include:

```bash
npm run student:dev
npm run manager:dev
npm run admin:dev
npm run backend:dev
```

The root `dev:all` script starts all four processes in the background. Root workspace script and port configuration currently list student `3000`, admin `3001`, manager `3002`, and backend `3003`; individual backend deployment/runtime configuration may use a different port, so follow the specific service's active environment and scripts.

For detailed component setup and configuration, consult each linked repository's README. Do not copy secrets into source control. Configure provider credentials through the deployment platform or untracked local environment files.

## API and external systems

The backend mounts route families for authentication, users, courses, tests, subscriptions, live sessions, content, analytics, administration, messaging, files, payments, AI, voice simulations, and immigration simulations. Swagger UI is registered by the server, with API documentation exposed at `/api-docs` in the backend implementation. Endpoint names and authorization requirements should be checked against the backend routes and generated API specification; this overview is not an exhaustive contract.

Integration families found in backend code/dependencies include PostgreSQL/Prisma, Redis, email, payment processing, file/media storage, AI and speech services, realtime messaging, and RTC/video. Availability and exact provider configuration are environment-specific.

## Security and operational notes

The backend source includes JWT access/refresh configuration, auth and temporary-auth middleware, role/plan checks, request validation, sanitization, rate limits, file-upload controls, CORS/security middleware, error handlers, and audit-related data models. These are implementation mechanisms, not a security certification or comprehensive security review. Production deployment should use strong secrets, least-privilege credentials, restrictive CORS origins, protected provider webhooks, and tested backup/restore procedures.

`render.yaml` provides a Render web-service configuration for the backend. Frontend repositories contain Vercel configuration. These files describe deployment options; they do not prove that a specific environment is currently deployed or healthy.

## Testing and quality

The backend repository contains test utilities and a comprehensive-platform test area; frontends declare lint scripts. The presence of test files does not establish current coverage or passing status. Run the tests and lint/build commands in each service repository before release, and validate cross-service flows against a controlled database and provider sandbox.

## Documentation and accuracy

This README is an architectural map, not a replacement for the implementation or a stable API contract. It was written from repository structure, manifests, server wiring, deployment configuration, and the Prisma schema. Historical notes under `_docs/` may be stale. Features requiring external credentials should be treated as integration-dependent until verified in the target environment.

## License

License status differs across repositories and is not stated here as a platform-wide license. Check each repository's license metadata before redistribution.
