# Backend Fixes Tracking Log

## How to Use This File
1. **Before fixing:** Mark task as "IN PROGRESS"
2. **After fixing:** Add verification notes and mark "COMPLETED"
3. **If issues:** Document and mark "NEEDS REVIEW"

---

## 🔴 PRIORITY 0: CRITICAL PERFORMANCE (Week 1)

### Task P0-1: Fix N+1 Queries in UserService.ts
**Status:** ⬜ NOT STARTED
**Category:** A1
**Risk:** 🟢 LOW
**Estimated Time:** 2 hours
**Assigned To:** Claude

**Files to Modify:**
- `src/domain/use-cases/UserService.ts`

**Changes Required:**
```typescript
// Find all findMany + loop patterns
// Add include: { _count: { select: { ... } } }
// Add take/limit to included relations
```

**Verification:**
- [ ] User listing page loads <100ms
- [ ] No Prisma query logs showing N+1 pattern
- [ ] Same data returned as before

**Notes:**
```

```

---

### Task P0-2: Fix Sync File Read in EmailService.ts
**Status:** ⬜ NOT STARTED
**Category:** A2
**Risk:** 🟢 VERY LOW
**Estimated Time:** 15 minutes
**Assigned To:** Claude

**Files to Modify:**
- `src/domain/use-cases/EmailService.ts` (lines 223-250)

**Changes Required:**
```typescript
// BEFORE
const logoBuffer = fs.readFileSync(logoPath);

// AFTER
const logoBuffer = await fs.promises.readFile(logoPath);
```

**Verification:**
- [ ] Email sends successfully
- [ ] Logo appears in email
- [ ] No `readFileSync` in code

**Notes:**
```
RECOMMENDED FIRST FIX - Easiest and safest
```

---

### Task P0-3: Add Database Indexes
**Status:** ⬜ NOT STARTED
**Category:** A3
**Risk:** 🟢 LOW
**Estimated Time:** 1 hour
**Assigned To:** Claude

**Files to Modify:**
- `prisma/schema.prisma`

**Changes Required:**
```prisma
model User {
  // Add these indexes
  @@index([email])
  @@index([role, status])
  @@index([subscriptionTier, createdAt])
}
```

**Verification:**
- [ ] Migration runs successfully
- [ ] User queries are faster
- [ ] No index errors in logs

**Notes:**
```

```

---

## 🟠 PRIORITY 1: SECURITY (Week 2)

### Task P1-1: Add Input Sanitization
**Status:** ⬜ NOT STARTED
**Category:** B1
**Risk:** 🟡 MEDIUM
**Estimated Time:** 3 hours
**Assigned To:** Claude

**Files to Modify:**
- `src/shared/utils/inputSanitizer.ts` (NEW FILE)
- `src/domain/use-cases/AiService.ts`
- `src/domain/use-cases/VapiService.ts`

**Changes Required:**
```typescript
// NEW FILE: inputSanitizer.ts
export function sanitizePrompt(input: string): string {
  return input
    .replace(/<script>/gi, '')
    .substring(0, 4000);
}

// Update AiService.ts
const sanitizedPrompt = sanitizePrompt(userInput);
```

**Verification:**
- [ ] Injection attempts blocked
- [ ] Normal prompts still work
- [ ] Length limits enforced

**Notes:**
```

```

---

### Task P1-2: Fix Error Information Leakage
**Status:** ⬜ NOT STARTED
**Category:** B2
**Risk:** 🟢 LOW
**Estimated Time:** 2 hours
**Assigned To:** Claude

**Files to Modify:**
- All service files with logger.error

**Changes Required:**
```typescript
// BEFORE
logger.error('Failed', { error, userPassword: password });

// AFTER
logger.error('Failed', { error: error.message, userId });
```

**Verification:**
- [ ] No passwords in logs
- [ ] No full user objects in logs
- [ ] Error tracking still works

**Notes:**
```

```

---

## 🟡 PRIORITY 2: DUPLICATION (Week 3)

### Task P2-1: Extract Regex Patterns
**Status:** ⬜ NOT STARTED
**Category:** C1
**Risk:** 🟢 LOW
**Estimated Time:** 2 hours
**Assigned To:** Claude

**Files to Modify:**
- `src/shared/constants/questionPatterns.ts` (NEW FILE)
- `src/domain/use-cases/AiService.ts`

**Changes Required:**
```typescript
// NEW FILE: questionPatterns.ts
export const QUESTION_PATTERNS = {
  questionNumber: /Question\s+\d+\s*[:]\s*([^?]+[?])/gi,
  // ... etc
};

// Update AiService.ts
import { QUESTION_PATTERNS } from '@shared/constants/questionPatterns';
```

**Verification:**
- [ ] Question extraction works
- [ ] Same results as before
- [ ] Code is cleaner

**Notes:**
```

```

---

### Task P2-2: Refactor Voice Config Duplication
**Status:** ⬜ NOT STARTED
**Category:** C2
**Risk:** 🟢 LOW
**Estimated Time:** 1 hour
**Assigned To:** Claude

**Files to Modify:**
- `src/shared/constants/voiceConfigs.ts` (NEW FILE)
- `src/domain/use-cases/VapiService.ts`

**Changes Required:**
```typescript
// NEW FILE: voiceConfigs.ts
const BASE_CONFIG = { quality: 'HIGH' };
export const VOICE_OPTIONS = [
  { ...BASE_CONFIG, id: 'france_male_1', ... },
  // ... 7 more
];

// Update VapiService.ts
import { VOICE_OPTIONS } from '@shared/constants/voiceConfigs';
```

**Verification:**
- [ ] All 8 voices still work
- [ ] Same assistant IDs used
- [ ] Code is shorter

**Notes:**
```

```

---

## 🟢 PRIORITY 3: ORGANIZATION (Week 4)

### Task P3-1: Extract Email Templates
**Status:** ⬜ NOT STARTED
**Category:** D1
**Risk:** 🟢 LOW
**Estimated Time:** 4 hours
**Assigned To:** Claude

**Files to Modify:**
- `src/shared/templates/email/wrapper.html` (NEW FILE)
- `src/domain/use-cases/EmailService.ts`

**Changes Required:**
```typescript
// Load from file instead of inline
import emailWrapper from '@shared/templates/email/wrapper.html';
```

**Verification:**
- [ ] Emails look the same
- [ ] Templates load correctly
- [ ] Easier to modify templates

**Notes:**
```

```

---

### Task P3-2: Simplify Email Interfaces
**Status:** ⬜ NOT STARTED
**Category:** D2
**Risk:** 🟢 LOW
**Estimated Time:** 2 hours
**Assigned To:** Claude

**Files to Modify:**
- `src/shared/types/email.ts` (NEW FILE)
- `src/domain/use-cases/EmailService.ts`

**Changes Required:**
```typescript
// Replace 15 interfaces with generic type
type EmailData<T extends EmailType> = {
  firstName: string;
  email: string;
} & EmailSpecificData<T>;
```

**Verification:**
- [ ] All email types still work
- [ ] TypeScript compiles
- [ ] IDE autocomplete works

**Notes:**
```

```

---

## 📊 PROGRESS SUMMARY

| Priority | Category | Total Tasks | Completed | In Progress | Not Started |
|----------|----------|-------------|-----------|-------------|-------------|
| P0 | Performance | 3 | 0 | 0 | 3 |
| P1 | Security | 2 | 0 | 0 | 2 |
| P2 | Duplication | 2 | 0 | 0 | 2 |
| P3 | Organization | 2 | 0 | 0 | 2 |
| **TOTAL** | - | **9** | **0** | **0** | **9** |

---

## 🎯 NEXT ACTION

**Ready to start? I recommend:**

### Option 1: Quick Win (Recommended for Confidence)
**Task:** P0-2 Fix Sync File Read
**Time:** 15 minutes
**Risk:** Very Low
**Benefit:** Immediate performance gain

### Option 2: High Impact
**Task:** P0-1 Fix N+1 Queries
**Time:** 2 hours
**Risk:** Low
**Benefit:** Major performance improvement

### Option 3: Security First
**Task:** P1-1 Add Input Sanitization
**Time:** 3 hours
**Risk:** Medium
**Benefit:** Security hardening

---

## 📝 FIX PROCEDURE

For each task:

1. **Read this log** - Understand what to do
2. **Create branch** - `git checkout -b fix/task-code`
3. **Make changes** - Follow "Changes Required" section
4. **Test locally** - Verify all verification checkboxes
5. **Update this log** - Mark "COMPLETED" and add notes
6. **Commit** - `git commit -m "Fix: Task description"`

---

**Last Updated:** 2026-03-02
**Current Status:** All tasks pending - ready to start! 🚀
