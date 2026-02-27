# ImmigrationSimulation Database Fields - Deep Analysis

## Current Database Schema (Prisma)

```prisma
model ImmigrationSimulation {
  id                      String             @id @default(cuid())
  userId                  String
  country                 String             // Unique to ImmigrationSimulation
  immigrationType         String             // Unique to ImmigrationSimulation
  level                   String             // Unique to ImmigrationSimulation
  status                  String
  aiEvaluationStatus      AIEvaluationStatus @default(PENDING)
  personalInfo            String             // JSON: stores questionsData, voicePreference, bookingType
  questions               String             // JSON: stores interview questions (unique to ImmigrationSimulation)
  responses               String             // JSON: stores user responses (unique to ImmigrationSimulation)
  currentQuestionIndex    Int                @default(0) // Unique to ImmigrationSimulation
  duration                Int
  scheduledDate           DateTime?           // Scheduled date for the simulation
  vapiSessionId           String?
  vapiAssistantId         String?
  finalScore              Int?
  finalReport             String?
  createdAt               DateTime           @default(now())
  startedAt               DateTime?
  completedAt             DateTime?
  aiEvaluationStartedAt   DateTime?
  aiEvaluationCompletedAt DateTime?
}
```

## Frontend Interface Requirements (All Pages)

### 1. `/immigration-simulations/page.tsx` (Main List Page)
```typescript
interface ImmigrationSimulation {
  id: string;
  country: string;
  immigrationType?: string;
  category?: string;
  status: 'SCHEDULED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED';
  finalScore?: number;
  score?: number;
  duration: number;
  createdAt: string;
  scheduledDate?: string;
  completedAt?: string;
  questionsData?: any;
}
```

### 2. `/immigration-simulations/[id]/page.tsx` (Simulation Room)
```typescript
interface ImmigrationSimulation {
  id: string;
  scheduledDate: string;        // REQUIRED
  voicePreference: string;       // REQUIRED - used for VAPI
  country: string;
  immigrationType: string;
  status: 'SCHEDULED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  duration: number;
}
```

### 3. `/immigration-simulations/questions/page.tsx` (Booking Page)
```typescript
interface ImmigrationSimulation {
  id: string;
  scheduledDate: string | null;
  country: string;
  immigrationType: string;
  voicePreference: string;       // REQUIRED - used for booking
  questionsData?: any;
  status: 'SCHEDULED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED';
  overallScore?: number;
  finalScore?: number | null;
  feedback?: string;
  duration: number;
  createdAt: string;
}
```

### 4. `/immigration-simulations/results/page.tsx` (Results Page)
```typescript
interface ImmigrationSimulation {
  id: string;
  country: string;
  immigrationType: string;
  status: 'SCHEDULED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'IN_PROGRESS';
  score?: number;
  overallScore?: number;
  finalScore?: number;
  feedback?: string;
  duration: number;
  createdAt: string;
  scheduledDate?: string;
  voicePreference?: string;      // Optional but used
  aiFeedbacks?: AIFeedback[];
  // Immigration-specific scores
  relevanceScore?: number;
  completenessScore?: number;
  clarityScore?: number;
  languageScore?: number;
  credibilityScore?: number;
}
```

## Backend Service Analysis

### How `voicePreference` is Currently Stored

**Current Implementation:**
- `voicePreference` is stored in `personalInfo` JSON (not a separate field)
- Backend extracts it from `personalInfo` when returning data (see `getSession` method)
- Frontend expects `voicePreference` as a direct property

**Code Evidence:**
```javascript
// Stored in personalInfo
const personalInfoWithMetadata = {
  ...(personalInfo || {}),
  scheduledDate: scheduledDateTime ? scheduledDateTime.toISOString() : null,
  voicePreference: voicePreference || questionsDataStored.voiceId || 'france_female_1',
  bookingType: bookingType || 'AUTO',
  questionsData: questionsDataStored
};

// Extracted when returning
const personalInfoParsed = JSON.parse(session.personalInfo);
voicePreference = personalInfoParsed.voicePreference || null;

return {
  ...session,
  scheduledDate,
  voicePreference,  // Extracted and returned as direct property
  bookingType,
  questionsData,
  personalInfoParsed
};
```

## Field Usage Analysis

### Fields Used Across All Pages

| Field | Database | Frontend Pages | Backend Service | Required? |
|-------|----------|----------------|-----------------|-----------|
| `id` | ✅ String | ✅ All pages | ✅ All methods | ✅ Yes |
| `userId` | ✅ String | ❌ Not exposed | ✅ All methods | ✅ Yes |
| `country` | ✅ String | ✅ All pages | ✅ All methods | ✅ Yes |
| `immigrationType` | ✅ String | ✅ All pages | ✅ All methods | ✅ Yes |
| `level` | ✅ String | ❌ Not in interfaces | ✅ Used in service | ✅ Yes |
| `status` | ✅ String | ✅ All pages | ✅ All methods | ✅ Yes |
| `scheduledDate` | ✅ DateTime? | ✅ All pages | ✅ Extracted from personalInfo | ✅ Yes |
| `voicePreference` | ❌ **NOT IN DB** | ✅ **REQUIRED** in 2 pages | ✅ Extracted from personalInfo | ⚠️ **MISMATCH** |
| `questionsData` | ❌ **NOT IN DB** | ✅ Used in 2 pages | ✅ Extracted from personalInfo | ⚠️ **MISMATCH** |
| `personalInfo` | ✅ String (JSON) | ❌ Not directly used | ✅ Stores voicePreference, questionsData | ✅ Yes |
| `questions` | ✅ String (JSON) | ❌ Not in interfaces | ✅ Used in service | ✅ Yes |
| `responses` | ✅ String (JSON) | ❌ Not in interfaces | ✅ Used in service | ✅ Yes |
| `currentQuestionIndex` | ✅ Int | ❌ Not in interfaces | ✅ Used in service | ✅ Yes |
| `duration` | ✅ Int | ✅ All pages | ✅ All methods | ✅ Yes |
| `finalScore` | ✅ Int? | ✅ Results page | ✅ Used in service | Optional |
| `finalReport` | ✅ String? | ❌ Not in interfaces | ✅ Used in service | Optional |
| `vapiSessionId` | ✅ String? | ❌ Not in interfaces | ✅ Used for VAPI | Optional |
| `vapiAssistantId` | ✅ String? | ❌ Not in interfaces | ✅ Used for VAPI | Optional |
| `createdAt` | ✅ DateTime | ✅ 2 pages | ✅ All methods | ✅ Yes |
| `startedAt` | ✅ DateTime? | ❌ Not in interfaces | ✅ Used in service | Optional |
| `completedAt` | ✅ DateTime? | ✅ 1 page | ✅ Used in service | Optional |
| `aiEvaluationStatus` | ✅ Enum | ❌ Not in interfaces | ✅ Used in service | ✅ Yes |
| `aiEvaluationStartedAt` | ✅ DateTime? | ❌ Not in interfaces | ✅ Used in service | Optional |
| `aiEvaluationCompletedAt` | ✅ DateTime? | ❌ Not in interfaces | ✅ Used in service | Optional |

## Critical Issues Found

### 1. `voicePreference` Field Mismatch ⚠️

**Problem:**
- Frontend **REQUIRES** `voicePreference` as a direct property (2 pages require it)
- Database does **NOT** have `voicePreference` as a separate field
- Currently stored in `personalInfo` JSON and extracted by backend

**Impact:**
- Frontend code expects `simulation.voicePreference` directly
- Backend extracts it from `personalInfo` and returns it
- This works but is inefficient and error-prone

**Recommendation:**
- **Option A (Recommended):** Add `voicePreference String?` field to database schema
  - Pros: Direct access, better performance, type safety
  - Cons: Schema change, migration needed
  
- **Option B:** Keep current approach (store in personalInfo)
  - Pros: No schema change
  - Cons: Requires JSON parsing, less efficient, harder to query

### 2. `questionsData` Field Mismatch ⚠️

**Problem:**
- Frontend uses `questionsData` in 2 pages
- Database does **NOT** have `questionsData` as a separate field
- Currently stored in `personalInfo` JSON

**Current Status:**
- Code comment says "ImmigrationSimulation doesn't have questionsData field (unlike VoiceSimulation)"
- Stored in `personalInfo` JSON
- Backend extracts it when returning data

**Recommendation:**
- Keep in `personalInfo` (as designed) - this is intentional difference from VoiceSimulation

## Comparison: ImmigrationSimulation vs VoiceSimulation

| Field | ImmigrationSimulation | VoiceSimulation | Notes |
|-------|----------------------|-----------------|-------|
| `country` | ✅ Separate field | ❌ Not in schema | Unique to Immigration |
| `immigrationType` | ✅ Separate field | ❌ Not in schema | Unique to Immigration |
| `level` | ✅ Separate field | ❌ Not in schema | Unique to Immigration |
| `questions` | ✅ String (JSON) | ❌ Not in schema | Unique to Immigration |
| `responses` | ✅ String (JSON) | ❌ Not in schema | Unique to Immigration |
| `currentQuestionIndex` | ✅ Int | ❌ Not in schema | Unique to Immigration |
| `personalInfo` | ✅ String (JSON) | ❌ Not in schema | Unique to Immigration |
| `voicePreference` | ❌ In personalInfo | ✅ Enum field | **DIFFERENCE** |
| `questionsData` | ❌ In personalInfo | ✅ Json field | **DIFFERENCE** |
| `scheduledDate` | ✅ DateTime? | ✅ DateTime | Both have it |
| `vapiSessionId` | ✅ String? | ✅ String? | Both have it |
| `vapiAssistantId` | ✅ String? | ✅ String? | Both have it |
| `finalScore` | ✅ Int? | ✅ Float? | Different types |
| `finalReport` | ✅ String? | ❌ Not in schema | Unique to Immigration |
| Score fields | ❌ Not in schema | ✅ Multiple (fluency, grammar, etc.) | Unique to Voice |

## Recommendations

### 1. Add `voicePreference` Field to Database ✅

**Reason:**
- Frontend requires it as a direct property
- Used in critical paths (simulation room, booking)
- Better performance than JSON parsing
- Easier to query and filter

**Schema Change:**
```prisma
model ImmigrationSimulation {
  // ... existing fields ...
  voicePreference         String?             // Voice ID (e.g., 'france_male_1')
  scheduledDate           DateTime?           // Scheduled date for the simulation
  // ... rest of fields ...
}
```

**Migration:**
- Extract existing `voicePreference` from `personalInfo` JSON
- Populate new field for existing records
- Update service to use direct field instead of extracting from JSON

### 2. Keep `questionsData` in `personalInfo` ✅

**Reason:**
- Intentional design difference from VoiceSimulation
- Not used as frequently as `voicePreference`
- Can stay in JSON for flexibility

### 3. Ensure Backend Always Returns Extracted Fields

**Current Implementation:**
- Backend extracts `voicePreference`, `scheduledDate`, `questionsData` from `personalInfo`
- Returns them as direct properties
- This works but is inefficient

**After Adding `voicePreference` Field:**
- Use direct field access
- Still extract `questionsData` from `personalInfo` (if needed)
- Better performance

## Summary

**Current State:**
- ✅ `scheduledDate` - Now in database (fixed)
- ⚠️ `voicePreference` - Stored in `personalInfo`, should be separate field
- ✅ `questionsData` - Intentionally in `personalInfo` (correct)

**Action Required:**
1. Add `voicePreference String?` to ImmigrationSimulation schema
2. Create migration to populate from existing `personalInfo` data
3. Update service to use direct field access
4. Test all pages to ensure `voicePreference` is available


## Current Database Schema (Prisma)

```prisma
model ImmigrationSimulation {
  id                      String             @id @default(cuid())
  userId                  String
  country                 String             // Unique to ImmigrationSimulation
  immigrationType         String             // Unique to ImmigrationSimulation
  level                   String             // Unique to ImmigrationSimulation
  status                  String
  aiEvaluationStatus      AIEvaluationStatus @default(PENDING)
  personalInfo            String             // JSON: stores questionsData, voicePreference, bookingType
  questions               String             // JSON: stores interview questions (unique to ImmigrationSimulation)
  responses               String             // JSON: stores user responses (unique to ImmigrationSimulation)
  currentQuestionIndex    Int                @default(0) // Unique to ImmigrationSimulation
  duration                Int
  scheduledDate           DateTime?           // Scheduled date for the simulation
  vapiSessionId           String?
  vapiAssistantId         String?
  finalScore              Int?
  finalReport             String?
  createdAt               DateTime           @default(now())
  startedAt               DateTime?
  completedAt             DateTime?
  aiEvaluationStartedAt   DateTime?
  aiEvaluationCompletedAt DateTime?
}
```

## Frontend Interface Requirements (All Pages)

### 1. `/immigration-simulations/page.tsx` (Main List Page)
```typescript
interface ImmigrationSimulation {
  id: string;
  country: string;
  immigrationType?: string;
  category?: string;
  status: 'SCHEDULED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED';
  finalScore?: number;
  score?: number;
  duration: number;
  createdAt: string;
  scheduledDate?: string;
  completedAt?: string;
  questionsData?: any;
}
```

### 2. `/immigration-simulations/[id]/page.tsx` (Simulation Room)
```typescript
interface ImmigrationSimulation {
  id: string;
  scheduledDate: string;        // REQUIRED
  voicePreference: string;       // REQUIRED - used for VAPI
  country: string;
  immigrationType: string;
  status: 'SCHEDULED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  duration: number;
}
```

### 3. `/immigration-simulations/questions/page.tsx` (Booking Page)
```typescript
interface ImmigrationSimulation {
  id: string;
  scheduledDate: string | null;
  country: string;
  immigrationType: string;
  voicePreference: string;       // REQUIRED - used for booking
  questionsData?: any;
  status: 'SCHEDULED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED';
  overallScore?: number;
  finalScore?: number | null;
  feedback?: string;
  duration: number;
  createdAt: string;
}
```

### 4. `/immigration-simulations/results/page.tsx` (Results Page)
```typescript
interface ImmigrationSimulation {
  id: string;
  country: string;
  immigrationType: string;
  status: 'SCHEDULED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'IN_PROGRESS';
  score?: number;
  overallScore?: number;
  finalScore?: number;
  feedback?: string;
  duration: number;
  createdAt: string;
  scheduledDate?: string;
  voicePreference?: string;      // Optional but used
  aiFeedbacks?: AIFeedback[];
  // Immigration-specific scores
  relevanceScore?: number;
  completenessScore?: number;
  clarityScore?: number;
  languageScore?: number;
  credibilityScore?: number;
}
```

## Backend Service Analysis

### How `voicePreference` is Currently Stored

**Current Implementation:**
- `voicePreference` is stored in `personalInfo` JSON (not a separate field)
- Backend extracts it from `personalInfo` when returning data (see `getSession` method)
- Frontend expects `voicePreference` as a direct property

**Code Evidence:**
```javascript
// Stored in personalInfo
const personalInfoWithMetadata = {
  ...(personalInfo || {}),
  scheduledDate: scheduledDateTime ? scheduledDateTime.toISOString() : null,
  voicePreference: voicePreference || questionsDataStored.voiceId || 'france_female_1',
  bookingType: bookingType || 'AUTO',
  questionsData: questionsDataStored
};

// Extracted when returning
const personalInfoParsed = JSON.parse(session.personalInfo);
voicePreference = personalInfoParsed.voicePreference || null;

return {
  ...session,
  scheduledDate,
  voicePreference,  // Extracted and returned as direct property
  bookingType,
  questionsData,
  personalInfoParsed
};
```

## Field Usage Analysis

### Fields Used Across All Pages

| Field | Database | Frontend Pages | Backend Service | Required? |
|-------|----------|----------------|-----------------|-----------|
| `id` | ✅ String | ✅ All pages | ✅ All methods | ✅ Yes |
| `userId` | ✅ String | ❌ Not exposed | ✅ All methods | ✅ Yes |
| `country` | ✅ String | ✅ All pages | ✅ All methods | ✅ Yes |
| `immigrationType` | ✅ String | ✅ All pages | ✅ All methods | ✅ Yes |
| `level` | ✅ String | ❌ Not in interfaces | ✅ Used in service | ✅ Yes |
| `status` | ✅ String | ✅ All pages | ✅ All methods | ✅ Yes |
| `scheduledDate` | ✅ DateTime? | ✅ All pages | ✅ Extracted from personalInfo | ✅ Yes |
| `voicePreference` | ❌ **NOT IN DB** | ✅ **REQUIRED** in 2 pages | ✅ Extracted from personalInfo | ⚠️ **MISMATCH** |
| `questionsData` | ❌ **NOT IN DB** | ✅ Used in 2 pages | ✅ Extracted from personalInfo | ⚠️ **MISMATCH** |
| `personalInfo` | ✅ String (JSON) | ❌ Not directly used | ✅ Stores voicePreference, questionsData | ✅ Yes |
| `questions` | ✅ String (JSON) | ❌ Not in interfaces | ✅ Used in service | ✅ Yes |
| `responses` | ✅ String (JSON) | ❌ Not in interfaces | ✅ Used in service | ✅ Yes |
| `currentQuestionIndex` | ✅ Int | ❌ Not in interfaces | ✅ Used in service | ✅ Yes |
| `duration` | ✅ Int | ✅ All pages | ✅ All methods | ✅ Yes |
| `finalScore` | ✅ Int? | ✅ Results page | ✅ Used in service | Optional |
| `finalReport` | ✅ String? | ❌ Not in interfaces | ✅ Used in service | Optional |
| `vapiSessionId` | ✅ String? | ❌ Not in interfaces | ✅ Used for VAPI | Optional |
| `vapiAssistantId` | ✅ String? | ❌ Not in interfaces | ✅ Used for VAPI | Optional |
| `createdAt` | ✅ DateTime | ✅ 2 pages | ✅ All methods | ✅ Yes |
| `startedAt` | ✅ DateTime? | ❌ Not in interfaces | ✅ Used in service | Optional |
| `completedAt` | ✅ DateTime? | ✅ 1 page | ✅ Used in service | Optional |
| `aiEvaluationStatus` | ✅ Enum | ❌ Not in interfaces | ✅ Used in service | ✅ Yes |
| `aiEvaluationStartedAt` | ✅ DateTime? | ❌ Not in interfaces | ✅ Used in service | Optional |
| `aiEvaluationCompletedAt` | ✅ DateTime? | ❌ Not in interfaces | ✅ Used in service | Optional |

## Critical Issues Found

### 1. `voicePreference` Field Mismatch ⚠️

**Problem:**
- Frontend **REQUIRES** `voicePreference` as a direct property (2 pages require it)
- Database does **NOT** have `voicePreference` as a separate field
- Currently stored in `personalInfo` JSON and extracted by backend

**Impact:**
- Frontend code expects `simulation.voicePreference` directly
- Backend extracts it from `personalInfo` and returns it
- This works but is inefficient and error-prone

**Recommendation:**
- **Option A (Recommended):** Add `voicePreference String?` field to database schema
  - Pros: Direct access, better performance, type safety
  - Cons: Schema change, migration needed
  
- **Option B:** Keep current approach (store in personalInfo)
  - Pros: No schema change
  - Cons: Requires JSON parsing, less efficient, harder to query

### 2. `questionsData` Field Mismatch ⚠️

**Problem:**
- Frontend uses `questionsData` in 2 pages
- Database does **NOT** have `questionsData` as a separate field
- Currently stored in `personalInfo` JSON

**Current Status:**
- Code comment says "ImmigrationSimulation doesn't have questionsData field (unlike VoiceSimulation)"
- Stored in `personalInfo` JSON
- Backend extracts it when returning data

**Recommendation:**
- Keep in `personalInfo` (as designed) - this is intentional difference from VoiceSimulation

## Comparison: ImmigrationSimulation vs VoiceSimulation

| Field | ImmigrationSimulation | VoiceSimulation | Notes |
|-------|----------------------|-----------------|-------|
| `country` | ✅ Separate field | ❌ Not in schema | Unique to Immigration |
| `immigrationType` | ✅ Separate field | ❌ Not in schema | Unique to Immigration |
| `level` | ✅ Separate field | ❌ Not in schema | Unique to Immigration |
| `questions` | ✅ String (JSON) | ❌ Not in schema | Unique to Immigration |
| `responses` | ✅ String (JSON) | ❌ Not in schema | Unique to Immigration |
| `currentQuestionIndex` | ✅ Int | ❌ Not in schema | Unique to Immigration |
| `personalInfo` | ✅ String (JSON) | ❌ Not in schema | Unique to Immigration |
| `voicePreference` | ❌ In personalInfo | ✅ Enum field | **DIFFERENCE** |
| `questionsData` | ❌ In personalInfo | ✅ Json field | **DIFFERENCE** |
| `scheduledDate` | ✅ DateTime? | ✅ DateTime | Both have it |
| `vapiSessionId` | ✅ String? | ✅ String? | Both have it |
| `vapiAssistantId` | ✅ String? | ✅ String? | Both have it |
| `finalScore` | ✅ Int? | ✅ Float? | Different types |
| `finalReport` | ✅ String? | ❌ Not in schema | Unique to Immigration |
| Score fields | ❌ Not in schema | ✅ Multiple (fluency, grammar, etc.) | Unique to Voice |

## Recommendations

### 1. Add `voicePreference` Field to Database ✅

**Reason:**
- Frontend requires it as a direct property
- Used in critical paths (simulation room, booking)
- Better performance than JSON parsing
- Easier to query and filter

**Schema Change:**
```prisma
model ImmigrationSimulation {
  // ... existing fields ...
  voicePreference         String?             // Voice ID (e.g., 'france_male_1')
  scheduledDate           DateTime?           // Scheduled date for the simulation
  // ... rest of fields ...
}
```

**Migration:**
- Extract existing `voicePreference` from `personalInfo` JSON
- Populate new field for existing records
- Update service to use direct field instead of extracting from JSON

### 2. Keep `questionsData` in `personalInfo` ✅

**Reason:**
- Intentional design difference from VoiceSimulation
- Not used as frequently as `voicePreference`
- Can stay in JSON for flexibility

### 3. Ensure Backend Always Returns Extracted Fields

**Current Implementation:**
- Backend extracts `voicePreference`, `scheduledDate`, `questionsData` from `personalInfo`
- Returns them as direct properties
- This works but is inefficient

**After Adding `voicePreference` Field:**
- Use direct field access
- Still extract `questionsData` from `personalInfo` (if needed)
- Better performance

## Summary

**Current State:**
- ✅ `scheduledDate` - Now in database (fixed)
- ⚠️ `voicePreference` - Stored in `personalInfo`, should be separate field
- ✅ `questionsData` - Intentionally in `personalInfo` (correct)

**Action Required:**
1. Add `voicePreference String?` to ImmigrationSimulation schema
2. Create migration to populate from existing `personalInfo` data
3. Update service to use direct field access
4. Test all pages to ensure `voicePreference` is available

