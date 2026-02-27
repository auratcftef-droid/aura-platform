# Simulation Access Control - Fix Plan

## Problem Summary

### Issue 1: Wrong Subscription Check (Tia Claude Pro Subscriber Redirected)
- **Current:** Uses `userProfile?.subscriptionTier` (stale/cached data)
- **Should:** Use `/subscriptions/active` API (real-time database data)

### Issue 2: Free Attempts Not Checked First
- **Current:** Redirects FREE/ESSENTIAL users immediately
- **Should:** Check free attempts counter first, allow access if < 5 simulations used

### Issue 3: Basic UI on Test-Niveau Page
- **Current:** Simple banner, no circular design
- **Should:** Modern circular progress counter showing X/5 simulations remaining

---

## Correct Access Logic

```
FOR VOICE SIMULATIONS (/simulation-vocale):
1. Fetch free attempts: GET /simulations/free-attempts/count
2. If remainingFreeAttempts > 0 → ALLOW ACCESS
3. If remainingFreeAttempts = 0:
   a. Fetch subscription: GET /subscriptions/active
   b. If tier = PREMIUM or PRO → ALLOW ACCESS
   c. Else → REDIRECT to /abonnement

FOR IMMIGRATION SIMULATIONS (/immigration-simulations):
1. Fetch free attempts: GET /simulations/free-attempts/count
2. If remainingFreeAttempts > 0 → ALLOW ACCESS
3. If remainingFreeAttempts = 0:
   a. Fetch subscription: GET /subscriptions/active
   b. If tier = PRO → ALLOW ACCESS
   c. Else → REDIRECT to /abonnement

FOR TEST-NIVEAU (/test-niveau):
1. Show circular progress counter (X/5)
2. Allow all cards to be clicked
3. On click → Apply same logic as above
4. If blocked → Show upgrade modal
```

---

## Files to Modify

### 1. `/app/simulation-vocale/page.tsx`
- Remove `userProfile?.subscriptionTier` check
- Add `fetchFreeAttempts()` function
- Add `checkAccessWithFreeAttempts()` function
- Update `checkSubscriptionAccess()` to use API

### 2. `/app/immigration-simulations/page.tsx`
- Same changes as voice simulations
- Adjust subscription tier requirement (PRO only)

### 3. `/app/test-niveau/page.tsx`
- Add circular progress counter component
- Redesign cards with modern layout
- Add better visual indicators
- Improve responsive design

---

## Circular Counter Design (From Research)

### Design Elements:
1. **Circle SVG with stroke-dasharray**
   - Outer circle: gray background
   - Inner circle: gradient fill (green → blue)
   - Percentage-based progress

2. **Center Content:**
   - Large number: "3/5"
   - Label: "Simulations restantes"
   - Sub-label: "60% utilisé"

3. **Colors:**
   - Green (> 3 remaining): #10B981
   - Yellow (2-3 remaining): #F59E0B
   - Red (< 2 remaining): #EF4444
   - Gray (0 remaining): #6B7280

4. **Animation:**
   - Smooth transition on value change
   - Pulse effect when low
   - Gradient animation

---

## Modern Card Design

### Layout:
```
+----------------------------------+
| [ICON]    [BADGE: Popular]      |
|                                  |
| Title                            |
| Description                      |
|                                  |
| ✓ Feature 1                      |
| ✓ Feature 2                      |
| ✓ Feature 3                      |
|                                  |
| [CTA Button]                     |
+----------------------------------+
```

### Features:
- Gradient borders on hover
- Shadow depth on hover
- Icon in gradient circle
- Feature checkmarks
- Price/tier badge
- Animated hover state
- Glassmorphism effect

---

## Implementation Plan

1. ✅ Create circular progress counter component
2. ✅ Fix voice simulation access logic
3. ✅ Fix immigration simulation access logic
4. ✅ Redesign test-niveau cards
5. ✅ Add animations and transitions
6. ✅ Test with different user types
7. ✅ Verify access logic

---

## Test Cases

### Test User Scenarios:
1. **New User (0/5 simulations used, FREE tier)**
   - ✅ Should access all simulations
   - ✅ Counter shows 5/5 remaining

2. **User with 3 simulations (3/5 used, FREE tier)**
   - ✅ Should access all simulations
   - ✅ Counter shows 2/5 remaining

3. **User with 5 simulations (5/5 used, FREE tier)**
   - ❌ Should be blocked
   - ✅ Redirected to /abonnement

4. **User with 5 simulations (5/5 used, PREMIUM tier)**
   - ✅ Should access voice simulations (subscription allows)
   - ❌ Should NOT access immigration (needs PRO)

5. **User with 5 simulations (5/5 used, PRO tier)**
   - ✅ Should access all simulations (subscription allows)
   - ✅ No redirect

6. **Tia Claude (Pro subscriber)**
   - ✅ Should access all simulations
   - ✅ No redirect (FIX THIS)

