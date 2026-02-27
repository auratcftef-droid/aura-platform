# Voice Simulation Issues - Complete Analysis

## 🔍 Issues Identified

### 1. **Authentication Error (401/400)**
**Problem**: Frontend getting 400 errors when calling `/voice-simulation/end/:simulationId`

**Root Cause**:
- Endpoint uses `temporaryOrRegularAuth('voice')` middleware
- Frontend sends request with `apiClient.post()` which should add Authorization header
- BUT: The endpoint expects either:
  - Regular JWT token in `Authorization: Bearer <token>` header
  - OR temporary token in query parameter `?token=<tempToken>`
- The frontend code at line 272-273 tries to add token to URL, but `apiClient.post()` might not handle query params correctly

**Location**: 
- Backend: `frontend/backend/src/routes/voiceSimulation.ts:2037`
- Frontend: `frontend/app/simulation-vocale/[id]/page.tsx:272-319`

### 2. **VAPI Assistant Configuration Mismatch**
**Problem**: Code uses OpenAI GPT-4, but user says they're NOT using OpenAI/Mistral/Gemini anymore

**Current Code**:
```typescript
// Line 279-280 in vapiService.ts
const modelProvider = 'openai' as 'openai' | 'mistral' | 'google';
const modelName = 'gpt-4';
```

**What User Says**: 
- Assistants work in VAPI CLI
- Assistants DON'T work on platform
- They're NOT using OpenAI/Mistral/Gemini

**Analysis**:
- User likely has **pre-configured assistants** in VAPI dashboard
- These assistants use a different provider (maybe Azure, 11labs, or custom)
- The code should use the **pre-configured assistant IDs** instead of creating new ones
- The code DOES check for pre-configured IDs (line 281-312), but might not be finding them

**Location**: `frontend/backend/src/services/vapiService.ts:256-687`

### 3. **CallId Validation Error (400)**
**Problem**: Backend rejects callId with 400 error

**Root Causes**:
1. **No callId found**: Line 523 throws "No active VAPI call found"
2. **Fake callId**: Line 527-533 rejects `web-call-...` placeholder IDs
3. **Invalid format**: Line 540-545 rejects non-UUID, non-`call_` format

**What Happens**:
- Frontend tries to recover callId (line 245 in page.tsx)
- But if recovery fails, it sends `null` or invalid callId
- Backend rejects it with 400 error

**Location**: 
- Backend: `frontend/backend/src/services/voiceSimulationService.ts:486-624`
- Frontend: `frontend/app/simulation-vocale/[id]/page.tsx:230-379`

### 4. **VAPI CLI vs Platform Difference**
**Why assistants work in CLI but not platform**:

**VAPI CLI**:
- Uses assistants directly by ID
- No serverUrl/function calls needed
- Works with any provider configured in dashboard

**Platform**:
- Tries to CREATE new assistants via API
- Requires serverUrl for function calls (if tools enabled)
- serverUrl must be PUBLIC (not localhost)
- Function calls might fail if serverUrl is localhost

**Key Difference**:
- CLI: Uses existing assistants ✅
- Platform: Creates new assistants ❌ (might fail if config doesn't match dashboard)

## 🔧 Solutions

### Fix 1: Authentication - Use Pre-configured Assistant IDs

The code already has logic to use pre-configured assistant IDs (line 281-312), but it might not be working. Check:

1. **Environment Variables**: Ensure assistant IDs are set:
```bash
VAPI_ASSISTANT_ID_FRANCE_FEMALE_1=a4dd78e3-d879-4565-a812-d1aec2833f14
VAPI_ASSISTANT_ID_FRANCE_MALE_1=5f235a16-75f4-44fd-99af-494f02f38c70
# ... etc for all 8 voices
```

2. **Assistant ID Validation**: The code validates the ID exists (line 290), but if validation fails, it tries to create new one. This might be the issue.

### Fix 2: Endpoint Authentication

The frontend should send token properly. Check if `apiClient.post()` handles query params:

```typescript
// Current (line 272-273):
const endUrl = token
  ? `/voice-simulation/end/${simulationId}?token=${token}`
  : `/voice-simulation/end/${simulationId}`;

// Problem: apiClient.post() might not handle query params in URL
// Solution: Send token in Authorization header OR in body
```

### Fix 3: CallId Recovery

The frontend has recovery logic (line 167-228), but it might not be working. Ensure:
1. `call-start` event fires and saves callId
2. `update-call-id` endpoint succeeds
3. callId is stored in localStorage as backup

### Fix 4: VAPI Configuration - Use Dashboard Assistants

Since assistants work in CLI, the user should:
1. Get assistant IDs from VAPI dashboard
2. Set them in environment variables
3. Code will use them instead of creating new ones

## 🎯 Immediate Actions

1. **Check VAPI Dashboard**: Get all 8 assistant IDs for the voices
2. **Set Environment Variables**: Add all `VAPI_ASSISTANT_ID_*` variables
3. **Test Assistant Validation**: Ensure the validation at line 290 works
4. **Fix Authentication**: Ensure frontend sends token correctly
5. **Test CallId Recovery**: Verify callId is captured and saved

## 📝 Code Locations

- **Backend Routes**: `frontend/backend/src/routes/voiceSimulation.ts`
- **Backend Service**: `frontend/backend/src/services/voiceSimulationService.ts`
- **VAPI Service**: `frontend/backend/src/services/vapiService.ts`
- **Frontend Page**: `frontend/app/simulation-vocale/[id]/page.tsx`
- **API Client**: `frontend/lib/api-client.ts`



