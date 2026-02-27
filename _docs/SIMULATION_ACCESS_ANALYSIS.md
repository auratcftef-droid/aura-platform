# Simulation Access Control - Current State & Fixes Needed

## Current Implementation Issues

### 1. **Simulation-Vocale Page** (`/simulation-vocale/page.tsx`)
**Problem:**
- Lines 94-109: Checks `userProfile?.subscriptionTier` directly
- Redirects FREE/ESSENTIAL users to `/abonnement` IMMEDIATELY
- Does NOT check free attempts first
- Does NOT use real subscription API (`/subscriptions/active`)

**Example:** Tia Claude (Pro subscriber) gets redirected because:
- `userProfile?.subscriptionTier` might be stale/outdated
- No check against actual active subscription from database

### 2. **Immigration-Simulations Page** (`/immigration-simulations/page.tsx`)
**Problem:**
- Lines 95-110: Same issue as voice simulations
- Checks `userProfile?.subscriptionTier`
- Redirects non-PRO users without checking free attempts

### 3. **Test-Niveau Page** (`/test-niveau/page.tsx`)
**Current State:**
- ✅ Already has `fetchFreeAttemptsInfo()` (line 139-148)
- ✅ Shows free attempts counter (lines 259-285)
- ✅ Blocks when `isBlocked` is true
- ⚠️  Counter UI is basic (simple banner)
- ⚠️  No circular progress design
- ⚠️  No modern card layout

---

## Correct Business Logic (User's Requirements)

### Free Simulations System
1. **ALL new users get 5 FREE real simulations** (any type: voice, immigration, TCF/TEF)
2. **Access check order:**
   ```
   Step 1: Check if user has remaining free attempts (< 5 used)
   Step 2: If yes → ALLOW ACCESS (regardless of subscription)
   Step 3: If no free attempts → Check subscription:
      - Voice Simulations: Require PREMIUM or PRO
      - Immigration Simulations: Require PRO
   Step 4: If no valid subscription → Redirect to /abonnement
   ```

### Backend Endpoint
- **Endpoint:** `GET /api/simulations/free-attempts/count`
- **Response:**
  ```json
  {
    "success": true,
    "data": {
      "freeAttemptsUsed": 2,
      "remainingFreeAttempts": 3,
      "canAccessPaid": true,
      "subscriptionTier": "PRO",
      "isBlocked": false
    }
  }
  ```

---

## Required Fixes

### Fix 1: Simulation-Vocale Page
**File:** `/app/simulation-vocale/page.tsx`

**Changes Needed:**
```typescript
const checkAccess = async () => {
  // Step 1: Check free attempts FIRST
  const freeAttemptsResponse = await apiClient.get('/simulations/free-attempts/count');
  
  if (freeAttemptsResponse.success && freeAttemptsResponse.data.remainingFreeAttempts > 0) {
    // User has free attempts - ALLOW ACCESS
    return true;
  }
  
  // Step 2: If no free attempts, check subscription from API (not userProfile)
  const subscriptionResponse = await apiClient.get('/subscriptions/active');
  
  if (subscriptionResponse.success && subscriptionResponse.data?.subscription) {
    const tier = subscriptionResponse.data.subscription.tier;
    
    // Voice simulations require PREMIUM or PRO
    if (tier === 'PREMIUM' || tier === 'PRO') {
      return true;
    }
  }
  
  // Step 3: No access - redirect
  toast.error('Les simulations vocales nécessitent un abonnement Premium ou Pro');
  router.push('/abonnement');
  return false;
};
```

### Fix 2: Immigration-Simulations Page
**File:** `/app/immigration-simulations/page.tsx`

**Same logic as above, but:**
- Immigration requires PRO only (not PREMIUM)

### Fix 3: Test-Niveau Page Redesign
**File:** `/app/test-niveau/page.tsx`

**Current Issues:**
- Basic banner design for free attempts counter
- No circular progress indicator
- Cards lack modern design
- No visual simulation counter

**Needed Improvements:**
1. **Circular Progress Counter** - Show 5/5, 4/5, 3/5, etc. in a circular design
2. **Modern Card Layout** - Better card design for test options
3. **Visual Indicators** - Icons, animations, better colors
4. **Responsive Design** - Mobile-friendly layout
5. **Better Explanations** - Clearer descriptions of each test tier

---

## Dribbble Design Inspiration

### Search Terms:
- "circular progress counter"
- "subscription cards ui"
- "test dashboard ui"
- "credit counter design"
- "usage counter ui"

### Design Elements to Implement:
1. **Circular Counter:**
   - Circle with remaining/total (5/5, 4/5, etc.)
   - Gradient stroke
   - Percentage fill
   - Animated progress

2. **Card Design:**
   - Gradient backgrounds
   - Hover effects
   - Icon badges
   - Feature lists with checkmarks
   - Price tags

3. **Layout:**
   - 3-column grid for cards
   - Hero section with counter
   - Clear CTAs
   - Status badges

---

## Implementation Status

### Currently Implemented:
- ✅ Backend endpoint: `/api/simulations/free-attempts/count`
- ✅ Free attempts tracking in database
- ✅ 5 free simulations limit
- ✅ Basic counter display on test-niveau page

### Missing/Broken:
- ❌ Voice simulations check userProfile instead of free attempts + API
- ❌ Immigration simulations check userProfile instead of free attempts + API
- ❌ Pro subscribers getting redirected (not checking subscription properly)
- ❌ No circular progress design
- ❌ Basic card layout on test-niveau page

### Needs Implementation:
1. Fix access control logic (free attempts first, then subscription API)
2. Redesign test-niveau page with circular counter
3. Modern card design
4. Better visual feedback
5. Responsive layout

---

## Next Steps

1. ✅ Fix simulation-vocale access control
2. ✅ Fix immigration-simulations access control
3. ✅ Redesign test-niveau page with circular counter
4. ✅ Add modern card design
5. ✅ Test with different user tiers (FREE, ESSENTIAL, PREMIUM, PRO)

