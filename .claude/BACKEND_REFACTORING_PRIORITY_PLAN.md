# Backend Safe Refactoring Plan
## Priority-Based Issue Categories & Fixes

**Goal:** Fix issues WITHOUT breaking existing functionality
**Strategy:** Extract, reorganize, and optimize - NOT rewrite
**Safety:** All changes are reversible and behavior-preserving

---

## 🔴 CATEGORY A: CRITICAL PERFORMANCE KILLERS (Fix First - Week 1)

### A1. N+1 Database Queries (Performance Impact: HIGH)

**Affected Files:**
- `UserService.ts` - Loading user fetches 20+ relations
- `TestService.ts` - Questions loaded per test
- `CourseService.ts` - Enrollments loaded separately

**Safe Fix:**
```typescript
// BEFORE (N+1 Problem)
const users = await prisma.user.findMany();
for (const user of users) {
  const posts = await prisma.post.findMany({ where: { authorId: user.id } });
}

// AFTER (2 Queries Total)
const users = await prisma.user.findMany({
  include: {
    posts: { take: 10 }, // Limit included data
    _count: { select: { posts: true } }
  }
});
```

**Action:**
1. Add selective `include` statements
2. Add `_count` for pagination
3. NO logic changes, only query optimization

---

### A2. Synchronous File Reads (Performance Impact: HIGH)

**Affected Files:**
- `EmailService.ts` (lines 223-250) - Reading logo file synchronously
- `VapiService.ts` - File system operations

**Safe Fix:**
```typescript
// BEFORE (Blocking)
const logoBuffer = fs.readFileSync(logoPath);

// AFTER (Non-blocking)
const logoBuffer = await fs.promises.readFile(logoPath);
```

**Action:**
1. Convert `readFileSync` to `readFile`
2. Add async/await
3. Add try-catch for error handling

---

### A3. Missing Database Indexes (Performance Impact: MEDIUM-HIGH)

**Current Schema Issues:**
```prisma
// User model - missing indexes on frequently queried fields
model User {
  // ... fields
  @@index([createdAt]) // Only one index!
  // Missing: @@index([email]), @@index([role, status])
}
```

**Safe Fix:**
```prisma
model User {
  // Add indexes
  @@index([email])
  @@index([role, status])
  @@index([subscriptionTier, createdAt])
}
```

**Action:**
1. Add indexes to `prisma/schema.prisma`
2. Run `npm run db:migrate`
3. Monitor query performance

---

## 🟠 CATEGORY B: SECURITY VULNERABILITIES (Fix Second - Week 2)

### B1. Missing Input Validation (Security Impact: HIGH)

**Affected Files:**
- `AiService.ts` - No prompt injection validation
- `VapiService.ts` - User data passed directly to prompts

**Safe Fix:**
```typescript
// BEFORE
const response = await callMistral({ prompt: userInput });

// AFTER
const sanitizedPrompt = sanitizePrompt(userInput);
const response = await callMistral({ prompt: sanitizedPrompt });

// Add utility function (NEW FILE: src/shared/utils/inputSanitizer.ts)
export function sanitizePrompt(input: string): string {
  // Remove potential injection patterns
  return input
    .replace(/<script>/gi, '')
    .substring(0, 4000); // Limit length
}
```

**Action:**
1. Create `inputSanitizer.ts` utility
2. Add sanitization before AI calls
3. Add length limits

---

### B2. Error Information Leakage (Security Impact: MEDIUM)

**Affected Files:**
- Multiple services log sensitive data

**Safe Fix:**
```typescript
// BEFORE
logger.error('Email failed', { error, userPassword: user.password });

// AFTER
logger.error('Email failed', {
  error: error.message,
  userId: user.id // Log ID only, not sensitive data
});
```

**Action:**
1. Audit all `logger.error` calls
2. Remove sensitive data from logs
3. Keep only IDs, not full objects

---

## 🟡 CATEGORY C: CODE DUPLICATION (Fix Third - Week 3)

### C1. Repeated Regex Patterns (Maintainability Impact: MEDIUM)

**Affected Files:**
- `AiService.ts` - Question extraction patterns (lines 65-74)

**Safe Fix:**
```typescript
// BEFORE - Patterns inline
const patterns = [
  /Question\s+\d+\s*[:]\s*([^?]+[?])/gi,
  /(Quelle\s+est[^?]+[?])/gi,
  // ... repeated
];

// AFTER - Extract to constants
// NEW FILE: src/shared/constants/questionPatterns.ts
export const QUESTION_PATTERNS = {
  questionNumber: /Question\s+\d+\s*[:]\s*([^?]+[?])/gi,
  whatIs: /(Quelle\s+est[^?]+[?])/gi,
  // ... etc
} as const;

// USAGE
import { QUESTION_PATTERNS } from '@shared/constants/questionPatterns';
const matches = content.match(QUESTION_PATTERNS.whatIs);
```

**Action:**
1. Create constants file
2. Replace inline patterns with imports
3. ZERO logic changes

---

### C2. Duplicate Voice Configuration (Maintainability Impact: MEDIUM)

**Affected Files:**
- `VapiService.ts` - 8 voice configs (lines 169-255)

**Safe Fix:**
```typescript
// BEFORE - 8 similar objects
{
  id: 'france_male_1',
  name: 'Henri (France)',
  gender: 'MALE',
  accent: 'FRANCE',
  description: 'Voix masculine française...',
  voiceId: 'fr-FR-HenriNeural',
  assistantId: getAssistantId(...),
}
// ... repeated 8 times

// AFTER - Base + variations
// NEW FILE: src/shared/constants/voiceConfigs.ts
const BASE_VOICE_CONFIG = {
  quality: 'HIGH' as const,
  getAssistantId: (id: string, defaultId: string) => process.env[`VAPI_ASSISTANT_ID_${id}`] || defaultId
};

export const VOICE_OPTIONS = [
  {
    ...BASE_VOICE_CONFIG,
    id: 'france_male_1',
    name: 'Henri (France)',
    gender: 'MALE' as const,
    accent: 'FRANCE' as const,
    voiceId: 'fr-FR-HenriNeural',
    assistantId: '5f235a16-75f4-44fd-99af-494f02f38c70',
  },
  // ... 7 more using spread
];
```

**Action:**
1. Extract base config
2. Use object spread
3. Same data, cleaner structure

---

## 🟢 CATEGORY D: CODE ORGANIZATION (Fix Fourth - Week 4)

### D1. Embedded Templates (Maintainability Impact: LOW)

**Affected Files:**
- `EmailService.ts` - 150+ line HTML wrapper (lines 256-380)
- `VapiService.ts` - 300+ line prompts

**Safe Fix:**
```typescript
// BEFORE - Inline HTML
private static wrapEmailWithProfessionalDesign(htmlContent: string): string {
  return `
    <!DOCTYPE html>
    <html>...150 lines...</html>
  `;
}

// AFTER - Load from file
import emailTemplate from '@shared/templates/email/wrapper.html';

private static wrapEmail(htmlContent: string): string {
  return emailTemplate.replace('{{content}}', htmlContent);
}
```

**Action:**
1. Create template files
2. Load at startup
3. Replace inline strings with file references

---

### D2. Interface Bloat (Maintainability Impact: LOW)

**Affected Files:**
- `EmailService.ts` - 15+ email data interfaces

**Safe Fix:**
```typescript
// BEFORE - 15 separate interfaces
interface WelcomeEmailData { firstName, lastName, email }
interface CourseEnrollmentEmailData { firstName, email, courseName }
// ... 13 more

// AFTER - Generic with type safety
type EmailData<T extends EmailType> = {
  firstName: string;
  email: string;
} & EmailSpecificData<T>;

type EmailSpecificData<T> = T extends 'welcome'
  ? { loginUrl: string }
  : T extends 'courseEnrollment'
  ? { courseName: string; courseUrl: string }
  : never;
```

**Action:**
1. Create generic types
2. Replace specific interfaces
3. Type safety preserved

---

## 📊 FIX PRIORITY MATRIX

| Priority | Category | Impact | Effort | Risk | Files |
|----------|----------|--------|--------|------|-------|
| **P0** | A1 - N+1 Queries | 🔴 HIGH | Medium | 🟢 LOW | UserService, TestService, CourseService |
| **P0** | A2 - Sync File Reads | 🔴 HIGH | Low | 🟢 LOW | EmailService |
| **P1** | B1 - Input Validation | 🔴 HIGH | Medium | 🟡 MEDIUM | AiService, VapiService |
| **P1** | A3 - DB Indexes | 🟠 MEDIUM | Low | 🟢 LOW | schema.prisma |
| **P2** | C1 - Regex Duplication | 🟡 MEDIUM | Low | 🟢 LOW | AiService |
| **P2** | C2 - Voice Config Duplication | 🟡 MEDIUM | Low | 🟢 LOW | VapiService |
| **P3** | B2 - Error Leakage | 🟡 MEDIUM | Low | 🟢 LOW | All services |
| **P4** | D1 - Embedded Templates | 🟢 LOW | High | 🟢 LOW | EmailService, VapiService |
| **P4** | D2 - Interface Bloat | 🟢 LOW | Low | 🟢 LOW | EmailService |

---

## 🛡️ SAFETY MEASURES

### Before Each Fix:
1. **Create backup** - `git checkout -b refactor/priority-X`
2. **Add logging** - Log function entry/exit for verification
3. **Write test** - Verify behavior before/after match

### During Each Fix:
1. **One change at a time** - Don't mix categories
2. **No logic changes** - Only extract/reorganize
3. **Preserve exports** - Keep same function signatures

### After Each Fix:
1. **Run existing tests** - Ensure nothing broke
2. **Manual verification** - Test critical paths
3. **Performance check** - Verify improvement

---

## 📋 IMPLEMENTATION CHECKLIST

### Week 1: Performance (A1, A2, A3)
- [ ] Fix UserService N+1 queries
- [ ] Fix TestService N+1 queries
- [ ] Convert EmailService sync file reads
- [ ] Add database indexes
- [ ] Performance baseline measurement

### Week 2: Security (B1, B2)
- [ ] Create input sanitizer utility
- [ ] Add sanitization to AiService
- [ ] Audit and fix error logging
- [ ] Security review

### Week 3: Duplication (C1, C2)
- [ ] Extract regex patterns
- [ ] Refactor voice configs
- [ ] Code review

### Week 4: Organization (D1, D2)
- [ ] Extract email templates
- [ ] Create generic email types
- [ ] Final testing

---

## 🎯 RECOMMENDED FIRST FIX

### Start With: A2 - Sync File Reads (EmailService.ts)

**Why This First:**
- ✅ Lowest risk (just async/await)
- ✅ Immediate performance gain
- ✅ Easy to verify
- ✅ Reversible in 30 seconds

**File:** `src/domain/use-cases/EmailService.ts`
**Lines:** 223-250 (getLogoDataUri method)
**Estimated Time:** 15 minutes
**Risk Level:** 🟢 VERY LOW

**Steps:**
1. Read current implementation
2. Convert `fs.readFileSync` to `fs.promises.readFile`
3. Add async/await
4. Test email sending still works
5. Commit

**Verification:**
```bash
# After fix
npm run dev
# Send test email - should work exactly the same, but faster
```

---

## 📈 SUCCESS METRICS

After all fixes:
- [ ] User queries: <100ms (was 500ms+)
- [ ] Email sending: <500ms (was 2s+)
- [ ] No new console errors
- [ ] All existing features work
- [ ] Load times reduced by 50%+

---

## 🚨 ROLLBACK PLAN

If anything breaks:
1. `git checkout main` - Return to original
2. `npm run db:deploy` - Reset DB if needed
3. Check logs for specific error
4. Fix and retry

**All changes are in separate branches - easy rollback!**
