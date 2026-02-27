# Backend Changes from Voice Simulation to Apply to Immigration Simulation

## CRITICAL CHANGES REQUIRED

### 1. **Prisma Schema Updates**
- [ ] Add `EXPIRED` to `ImmigrationSimulationStatus` enum (if using enum, or update status field)
- [ ] Ensure status field supports: `SCHEDULED`, `ACTIVE`, `COMPLETED`, `CANCELLED`, `EXPIRED`
- [ ] Add `scheduledDate` field if not present
- [ ] Add `questionsData` JSON field for storing immigration questions
- [ ] Link to `ImmigrationAIFeedback` model (similar to `AIFeedback` for voice)

### 2. **Race Condition Protection (CRITICAL)**
- [ ] Update `startImmigrationSimulation()` to use `prisma.$transaction` with `Serializable` isolation
- [ ] Atomic status check and update (SCHEDULED → ACTIVE)
- [ ] Prevent duplicate starts when multiple users click simultaneously
- [ ] Add 10-second transaction timeout

### 3. **Status Management**
- [ ] Add `markExpiredImmigrationSessions()` cron job/admin function
- [ ] Dynamic status correction in history endpoint:
  - If `SCHEDULED` and `scheduledDate` is past → show as `EXPIRED`
  - If `EXPIRED` and `scheduledDate` is future → show as `SCHEDULED`
- [ ] Update reschedule to change `EXPIRED` → `SCHEDULED`

### 4. **Simulation Counting & Limits**
- [ ] Update `getMonthlyImmigrationSimulationCount()` to only count:
  - `COMPLETED` status
  - With associated `ImmigrationAIFeedback`
- [ ] Enforce max 2 valid simulations per month
- [ ] Update `checkSimulationLimit()` to work with immigration type

### 5. **Rescheduling Functionality**
- [ ] Add `rescheduleImmigrationSimulation(simulationId, newDate)` method
- [ ] Change status from `EXPIRED` to `SCHEDULED` on reschedule
- [ ] Send email confirmation on rescheduling
- [ ] Add `sendImmigrationSimulationReschedulingEmail()` to emailService

### 6. **Cancellation & Deletion**
- [ ] Ensure `CANCELLED` sessions can be deleted
- [ ] Add `deleteImmigrationSimulation(simulationId)` endpoint
- [ ] Only allow deletion of `CANCELLED` simulations

### 7. **Authentication & Authorization**
- [ ] Apply `temporaryOrRegularAuth('immigration')` middleware to:
  - `/api/immigration-simulation/start/:id`
  - `/api/immigration-simulation/:id` (get single)
  - `/api/immigration-simulation/history` (if accessed via link)
- [ ] Ensure `simulationAccessMiddleware` supports 'immigration' type
- [ ] Test both temporary token (email link) and regular JWT flows

### 8. **Error Handling**
- [ ] Add graceful error handling with status rollback
- [ ] If external API fails, revert status to `SCHEDULED`
- [ ] Clear error messages for rate limiting

### 9. **Email Service**
- [ ] Add `sendImmigrationSimulationBookingEmail()`
- [ ] Add `sendImmigrationSimulationReschedulingEmail()`
- [ ] Include temporary token in email links

### 10. **Admin Endpoints**
- [ ] Add `POST /api/immigration-simulation/admin/mark-expired`
- [ ] Require `SENIOR_MANAGER` or `ADMIN` role
- [ ] Mark all expired sessions in database

### 11. **Database Connection Pool**
- [x] Already increased to 100 globally (applies to all Prisma clients)

### 12. **Session Storage**
- [ ] Consider migrating from memory-based `Map` to Redis (future improvement)
- [ ] For now, keep memory-based but document limitation

## IMPLEMENTATION ORDER

1. **Phase 1: Schema & Core Service** (Critical)
   - Update Prisma schema
   - Add race condition protection to start method
   - Add status management methods

2. **Phase 2: Routes & Endpoints** (High Priority)
   - Update routes with proper middleware
   - Add reschedule, cancel, delete endpoints
   - Add admin mark-expired endpoint

3. **Phase 3: Email & Notifications** (Medium Priority)
   - Add email service methods
   - Integrate with booking/reschedule flows

4. **Phase 4: Frontend Integration** (High Priority)
   - Redesign dashboard page
   - Implement immediate start flow
   - Add stats and history display

