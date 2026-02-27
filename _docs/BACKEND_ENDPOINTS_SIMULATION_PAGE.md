# Backend Endpoints Required by Simulation Page

## Overview
This document lists all backend API endpoints that the `/simulation-vocale` page requires to function properly.

---

## 1. **GET /api/users/stats/count**
**Purpose**: Get platform-wide user statistics (for hero section student count)

**Authentication**: Required (`authenticate` middleware)

**Response Format**:
```json
{
  "success": true,
  "data": {
    "totalUsers": 2500,
    "activeUsers": 1800,
    "premiumSubscribers": 120,
    "totalVoiceSimulations": 5000,
    "completedVoiceSimulations": 3500,
    "count": 2500  // Backward compatibility
  },
  "cached": false
}
```

**Implementation**: `frontend/backend/src/routes/users.ts` (lines 120-182)
- Cached for 60 seconds
- Returns aggregate stats from database

---

## 2. **GET /api/simulations/free-attempts/count**
**Purpose**: Check remaining free simulation attempts for user

**Authentication**: Required (`authenticate` middleware)

**Response Format**:
```json
{
  "success": true,
  "data": {
    "totalSimulationsUsed": 2,
    "remainingSimulations": 3,
    "maxSimulations": 5,
    "subscriptionTier": "FREE",
    "isBlocked": false,
    "canAccessPaid": false,
    "periodStartDate": "2024-01-01T00:00:00.000Z",
    "periodEndDate": "2024-01-31T23:59:59.999Z",
    "daysRemaining": 15,
    "freeAttemptsUsed": 2,
    "remainingFreeAttempts": 3,
    "breakdown": {
      "testAttempts": 1,
      "voiceSimulations": 1,
      "immigrationSimulations": 0
    }
  }
}
```

**Implementation**: `frontend/backend/src/routes/simulations.ts` (lines 977-1058)
- Uses `checkSimulationLimit()` service
- Counts all simulation types (testAttempt, VoiceSimulation, ImmigrationSimulation)
- Only counts COMPLETED simulations with valid feedback

---

## 3. **GET /api/subscriptions/active**
**Purpose**: Get user's active subscription tier

**Authentication**: Required (`authenticate` middleware)

**Response Format**:
```json
{
  "success": true,
  "data": {
    "subscription": {
      "id": "sub_123",
      "tier": "PREMIUM",
      "status": "ACTIVE",
      "startDate": "2024-01-01T00:00:00.000Z",
      "endDate": "2024-12-31T23:59:59.999Z",
      "currentPeriodStart": "2024-01-01T00:00:00.000Z",
      "currentPeriodEnd": "2024-01-31T23:59:59.999Z",
      "user": {
        "id": "user_123",
        "firstName": "John",
        "lastName": "Doe",
        "email": "john@example.com"
      }
    }
  },
  "message": "Active subscription retrieved successfully"
}
```

**Implementation**: 
- Route: `frontend/backend/src/routes/subscriptions.ts` (line 54)
- Controller: `frontend/backend/src/controllers/subscriptionController.ts` (lines 103-139)
- Service: `frontend/backend/src/services/subscriptionService.ts` (lines 298-359)
- Falls back to user's `subscriptionTier` if no active subscription record exists

---

## 4. **GET /api/voice-simulation/history**
**Purpose**: Get user's voice simulation history

**Authentication**: Required (`authenticate` middleware)

**Response Format**:
```json
{
  "success": true,
  "data": [
    {
      "id": "sim_123",
      "userId": "user_123",
      "scheduledDate": "2024-01-15T10:00:00.000Z",
      "voicePreference": "FEMALE",
      "status": "COMPLETED",
      "overallScore": 85,
      "fluencyScore": 90,
      "grammarScore": 80,
      "vocabularyScore": 85,
      "pronunciationScore": 88,
      "coherenceScore": 82,
      "feedback": "Excellent performance...",
      "duration": 600,
      "createdAt": "2024-01-15T09:00:00.000Z",
      "updatedAt": "2024-01-15T10:10:00.000Z",
      "questionsData": {
        "voiceName": "Sophie",
        "voiceId": "voice_123"
      }
    }
  ],
  "cached": false
}
```

**Implementation**: `frontend/backend/src/routes/voiceSimulation.ts` (lines 862-988)
- Cached for 2 minutes
- Automatically updates EXPIRED status for SCHEDULED simulations past their date
- Filters out invalid simulations
- Returns serialized dates as ISO strings

---

## 5. **GET /api/voice-simulation/monthly-count**
**Purpose**: Get user's monthly voice simulation usage count

**Authentication**: Required (`authenticate` middleware)

**Response Format**:
```json
{
  "success": true,
  "data": {
    "monthlyCount": 1,
    "limit": 2,
    "remaining": 1,
    "subscriptionTier": "PREMIUM"
  },
  "cached": false
}
```

**Implementation**: `frontend/backend/src/routes/voiceSimulation.ts` (lines 1089-1171)
- Cached for 1 minute
- Only counts COMPLETED simulations with AI feedback
- Limits: PREMIUM/PRO = 2/month, FREE = 0 (no access)
- Counts simulations created in current month

---

## 6. **GET /api/users/preferences/voice**
**Purpose**: Get user's saved voice preference

**Authentication**: Required (`authenticate` middleware)

**Response Format**:
```json
{
  "success": true,
  "data": {
    "voiceId": "voice_123",
    "voiceName": "Sophie",
    "gender": "FEMALE",
    "accent": "French"
  }
}
```

**Implementation**: `frontend/backend/src/routes/users.ts` (lines 252-275)
- Reads from user's `preferences` JSON field
- Returns null if no preference saved

---

## 7. **POST /api/voice-simulation/book**
**Purpose**: Create a new voice simulation booking

**Authentication**: Required (`authenticate` middleware)

**Request Body**:
```json
{
  "bookingType": "AUTO",
  "preferredDates": ["2024-01-15T10:00:00.000Z"],
  "voicePreference": "voice_123"
}
```

**Response Format**:
```json
{
  "success": true,
  "data": {
    "simulation": {
      "id": "sim_123",
      "userId": "user_123",
      "scheduledDate": "2024-01-15T10:00:00.000Z",
      "status": "SCHEDULED",
      "voicePreference": "FEMALE"
    },
    "booking": {
      "id": "booking_123",
      "bookingType": "AUTO"
    }
  },
  "message": "Simulation booked successfully"
}
```

**Implementation**: `frontend/backend/src/routes/voiceSimulation.ts` (lines 630-668)
- Uses `voiceSimulationService.bookSimulation()`
- For AUTO booking type, immediately schedules simulation
- Validates subscription access and limits
- Returns simulation ID for redirect to simulation room

---

## Access Control Logic

The frontend uses a two-step access check:

1. **Step 1**: Check free attempts (`/simulations/free-attempts/count`)
   - If `remainingFreeAttempts > 0` → Grant access with `FREE_WITH_ATTEMPTS` tier

2. **Step 2**: Check active subscription (`/subscriptions/active`)
   - If `tier === 'PREMIUM' || tier === 'PRO'` → Grant access
   - Otherwise → Deny access and redirect to subscription page

---

## Error Handling

All endpoints return consistent error format:
```json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error message"
}
```

Common HTTP status codes:
- `200`: Success
- `400`: Bad Request (validation errors)
- `401`: Unauthorized (missing/invalid token)
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found
- `500`: Internal Server Error

---

## Caching Strategy

Several endpoints use caching to reduce database load:

- `/users/stats/count`: 60 seconds cache
- `/voice-simulation/history`: 2 minutes cache
- `/voice-simulation/monthly-count`: 1 minute cache

Cache keys are user-specific to ensure data isolation.

---

## Database Models Used

- `User`: User information and preferences
- `VoiceSimulation`: Simulation records
- `Subscription`: Active subscriptions
- `AIFeedback`: AI evaluation results (for valid simulation count)
- `SimulationBooking`: Booking records

---

## Services Used

- `voiceSimulationService`: Core simulation logic
- `subscriptionService`: Subscription management
- `simulationLimitService`: Limit checking (`checkSimulationLimit()`)
- `cacheService`: Response caching
- `i18nService`: Internationalization

---

## Notes

1. All endpoints require authentication via JWT token
2. User ID is extracted from JWT token (`req.user.userId` or `req.user.id`)
3. Dates are serialized as ISO strings in responses
4. Status validation: SCHEDULED simulations past their date are auto-marked as EXPIRED
5. Only COMPLETED simulations with AI feedback count toward monthly limits
6. Free users get 5 free attempts across all simulation types (test, voice, immigration)

