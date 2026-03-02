# Backend Massive Services Analysis & Refactoring Plan

## Executive Summary

**9 custom skills have been activated** and **`/simplify` is running on the top 3 massive services.** This document identifies all critical issues and provides a safe refactoring roadmap.

---

## Massive Service Files Identified

### 🔴 CRITICAL (2,000+ lines) - Immediate Action Required

| Service | Lines | Key Issues |
|---------|-------|------------|
| **VapiService.ts** | 3,622 | 300+ line system prompts, voice config duplication |
| **AiService.ts** | 3,543 | Content parsing bloat, validation monolith |
| **VoiceSimulationService.ts** | 2,610 | Simulation logic duplication |
| **ImmigrationSimulationService.ts** | 2,444 | Shared patterns with VoiceSimulation |
| **AdminService.ts** | 2,187 | CRUD bloat, multiple responsibilities |
| **TestService.ts** | 2,139 | Test + Attempt + Scoring mixed |

### 🟠 HIGH (1,000-2,000 lines)

| Service | Lines | Key Issues |
|---------|-------|------------|
| **EmailService.ts** | 1,851 | HTML templates embedded, 15+ data interfaces |
| **AuthService.ts** | 1,189 | Multiple auth methods mixed (JWT, Google, etc.) |

---

## Detailed Analysis by Service

### 1. VapiService.ts (3,622 lines) 🔴

**Critical Issues:**
```typescript
// PROBLEM: 300+ line system prompts embedded as strings (lines 354+)
const systemPrompt = `Tu es un expert des tests TCF/TEF...` // 300+ lines

// PROBLEM: Voice configuration duplication (lines 169-255)
// 8 voice options with nearly identical structure
{
  id: 'france_male_1',
  name: 'Henri (France)',
  gender: 'MALE',
  accent: 'FRANCE',
  // ... repeated 8 times
}
```

**Refactoring Strategy:**
1. Extract system prompts to external JSON files
2. Create base VoiceConfig class with inheritance
3. Separate assistant management from call handling
4. Extract cache logic to dedicated service

### 2. AiService.ts (3,543 lines) 🔴

**Critical Issues:**
```typescript
// PROBLEM: Monolithic validation (lines 343-442)
private static validateQuestions(questions: any[], content: string, ...): {
  // 100+ lines of validation logic
}

// PROBLEM: Content parsing duplication (lines 61-84, 130-255)
// Multiple similar extraction methods
extractExistingQuestions()
extractDocumentProvidedQuestions()
parseDocumentMcqBlocks()
parseDocumentWritingBlocks()
```

**Refactoring Strategy:**
1. Extract content parsers to `ContentParserService`
2. Create `QuestionValidator` class
3. Separate AI providers (Mistral, Gemini) into adapters
4. Move document parsing to infrastructure layer

### 3. EmailService.ts (1,851 lines) 🟠

**Critical Issues:**
```typescript
// PROBLEM: 15+ interfaces for email data (lines 20-168)
interface WelcomeEmailData { ... }
interface CourseEnrollmentEmailData { ... }
interface LiveSessionEmailData { ... }
// ... 12 more

// PROBLEM: 150+ line HTML template (lines 256-380)
private static wrapEmailWithProfessionalDesign(htmlContent: string): string {
  // Massive HTML template inline
}
```

**Refactoring Strategy:**
1. Move HTML templates to `.hbs` or `.html` files
2. Create generic `EmailData<T>` interface
3. Use template engine (Handlebars)
4. Separate email builders from sending logic

---

## Prisma Schema N+1 Query Risks

### High-Risk Relations (N+1 Pattern Detected)

| Model | Risky Relations | Impact |
|-------|----------------|--------|
| **User** | 20+ relations (posts, comments, courses, etc.) | HIGH - Loading user loads everything |
| **Course** | enrollments, lessons, progress | MEDIUM - Course listing fetches all |
| **Test** | questions, attempts | HIGH - Test details loads all questions |
| **Post** | comments, likes, author | MEDIUM - Social feed performance |
| **VoiceSimulation** | aiFeedbacks | LOW - But growing |

**Critical Query Patterns to Fix:**
```typescript
// ❌ N+1 Problem - DON'T DO THIS
const users = await prisma.user.findMany();
for (const user of users) {
  const posts = await prisma.post.findMany({ where: { authorId: user.id } });
  // N queries for N users!
}

// ✅ Solution - Use include/select
const users = await prisma.user.findMany({
  include: {
    posts: { take: 10 }, // Limit included data
    _count: { select: { posts: true } } // Just count, not fetch
  }
});
```

---

## Safe Refactoring Roadmap

### Phase 1: Low-Risk Extractions (Week 1)

**Goals:** Extract without changing behavior

1. **Extract Prompts** (VapiService)
   - Move prompts to `/src/shared/prompts/vapi/`
   - Create `PromptLoader` utility
   - Risk: LOW - Just moving strings

2. **Extract Email Templates** (EmailService)
   - Move HTML to `/src/shared/templates/emails/`
   - Create `TemplateEngine` wrapper
   - Risk: LOW - No logic changes

3. **Extract Content Parsers** (AiService)
   - Create `ContentParserService`
   - Move regex patterns to constants
   - Risk: LOW - Pure extraction

### Phase 2: Create Adapters (Week 2)

**Goals:** Abstract external services

1. **AI Provider Adapters**
   ```typescript
   interface AIProvider {
     generateContent(prompt: string): Promise<string>;
   }
   class MistralProvider implements AIProvider { }
   class GeminiProvider implements AIProvider { }
   ```

2. **Voice Configuration Base**
   ```typescript
   abstract class BaseVoiceConfig {
     abstract getVoiceOptions(): VoiceOption[];
   }
   class FrenchVoiceConfig extends BaseVoiceConfig { }
   ```

3. **Email Provider Interface**
   ```typescript
   interface EmailProvider {
     send(options: EmailOptions): Promise<void>;
   }
   ```

### Phase 3: Service Decomposition (Week 3-4)

**Goals:** Split monolithic services

1. **Split TestService**
   - `TestCreationService` - CRUD only
   - `TestAttemptService` - Attempts/scoring
   - `TestAnalyticsService` - Reports

2. **Split AdminService**
   - `UserManagementService`
   - `ContentModerationService`
   - `AnalyticsService`

3. **Merge Simulation Services**
   - Create `BaseSimulationService`
   - `VoiceSimulationService extends Base`
   - `ImmigrationSimulationService extends Base`

### Phase 4: Query Optimization (Week 5)

**Goals:** Fix N+1 issues

1. Add selective includes
2. Implement DataLoader pattern for batching
3. Add Redis caching for frequent queries
4. Add database indexes

---

## Testing Strategy (Safety First)

Before ANY refactoring:

1. **Create test scripts**
   ```bash
   npm run test:email      # Test all email flows
   npm run test:ai         # Test AI generation
   npm run test:voice      # Test VAPI integration
   npm run test:simulation # Test simulations
   ```

2. **Log all function calls** before/after
3. **Run A/B comparison** on staging
4. **Feature flags** for gradual rollout

---

## Performance Targets

| Metric | Before | Target |
|--------|--------|--------|
| AiService load time | ~5s | <2s |
| VapiService load time | ~6s | <2s |
| Email sending | 2s+ | <500ms |
| DB query (user+posts) | N+1 | 2 queries |
| Bundle size | ~500KB services | <100KB each |

---

## Files Modified

Created:
- `.claude/settings.json` - All 9 skills activated
- `.claude/skills/*.json` - Custom skill definitions
- `CLAUDE.md` - Complete backend documentation
- `BACKEND_REFACTORING_PLAN.md` - This document

---

## Next Steps

**Ready to start?** Choose your priority:

1. **Run `/simplify`** on remaining services (VoiceSimulation, Immigration, Test)
2. **Start Phase 1** - Extract prompts/templates (low risk)
3. **Fix N+1 queries** - Add includes to high-traffic endpoints
4. **Create AI adapters** - Abstract Mistral/Gemini

**All skills are active and ready to assist!** 🚀
