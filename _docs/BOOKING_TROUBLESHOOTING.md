# Immigration Booking Troubleshooting Guide

## ✅ What Was Added to Schema

### 1. `scheduledDate DateTime?` ✅
- **Purpose:** Scheduled date for the simulation
- **Frontend Requirement:** Required by all pages
- **Status:** ✅ Added and working

### 2. `voicePreference String?` ✅
- **Purpose:** Voice ID (e.g., 'france_male_1', 'quebec_female_1')
- **Frontend Requirement:** REQUIRED by 2 pages
- **Status:** ✅ Added and working

### 3. `updatedAt DateTime @updatedAt` ✅
- **Purpose:** Track when record is modified (useful for audit/debugging)
- **Comparison:** VoiceSimulation has this field
- **Status:** ✅ Added for consistency

## Will Booking Work Now?

**YES, booking should work now** because:
1. ✅ All required fields are in the schema
2. ✅ Prisma Client regenerated with new fields
3. ✅ Frontend Prisma Client synced
4. ✅ Service code updated to use dedicated fields
5. ✅ Database columns added

## If Booking Still Doesn't Work - Troubleshooting Steps

### Step 1: Verify Servers Are Restarted
```bash
# Check if backend is running
ps aux | grep "nodemon\|ts-node" | grep -v grep

# Check if frontend is running  
ps aux | grep "next dev" | grep -v grep

# If not running, restart:
cd frontend/backend && npm run dev
cd frontend && npm run dev
```

### Step 2: Verify Prisma Client Has New Fields
```bash
# Check backend Prisma Client
grep -A 5 "voicePreference" frontend/backend/node_modules/.prisma/client/index.d.ts | head -10

# Check frontend Prisma Client
grep -A 5 "voicePreference" frontend/node_modules/.prisma/client/index.d.ts | head -10

# Both should show: voicePreference?: string | null
```

### Step 3: Check Database Columns Exist
```bash
cd frontend/backend
node -e "const { PrismaClient } = require('@prisma/client'); const p = new PrismaClient(); p.\$queryRaw\`SELECT column_name FROM information_schema.columns WHERE table_name = 'immigration_simulations' AND column_name IN ('scheduledDate', 'voicePreference', 'updatedAt')\`.then(r => { console.log('Columns:', r); p.\$disconnect(); process.exit(0); });"
```

Expected output:
```
Columns: [
  { column_name: 'scheduledDate' },
  { column_name: 'voicePreference' },
  { column_name: 'updatedAt' }
]
```

### Step 4: Test Prisma Create Directly
```bash
cd frontend/backend
node -e "
const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p.immigrationSimulation.create({
  data: {
    userId: 'test-user',
    country: 'CANADA',
    immigrationType: 'skilled_worker',
    level: 'B1',
    status: 'SCHEDULED',
    scheduledDate: new Date('2025-11-20T10:00:00Z'),
    voicePreference: 'france_male_1',
    personalInfo: '{}',
    questions: '[]',
    responses: '{}',
    currentQuestionIndex: 0,
    duration: 300
  }
}).then(r => {
  console.log('✅ SUCCESS! ID:', r.id);
  return p.immigrationSimulation.delete({ where: { id: r.id } });
}).then(() => {
  p.\$disconnect();
  process.exit(0);
}).catch(e => {
  console.error('❌ ERROR:', e.message);
  p.\$disconnect();
  process.exit(1);
});
"
```

**If this test fails:**
- Error shows which field is missing
- Check Prisma Client generation
- Check database schema sync

### Step 5: Check Backend Logs
```bash
# Watch backend logs in real-time
tail -f /tmp/backend.log

# Or check recent errors
tail -100 /tmp/backend.log | grep -E "error|Error|ERROR|scheduledDate|voicePreference|Unknown argument"
```

**Look for:**
- "Unknown argument scheduledDate" → Prisma Client not regenerated
- "Unknown argument voicePreference" → Prisma Client not regenerated
- "cached plan must not change result type" → Database connection cache issue (restart backend)

### Step 6: Re-sync Prisma Clients
```bash
# From frontend directory
npm run prisma:generate

# Or manually:
cd frontend/backend && npx prisma generate
cd ../.. && rm -rf frontend/node_modules/.prisma
cp -r frontend/backend/node_modules/.prisma frontend/node_modules/
```

### Step 7: Clear Database Connection Cache
```bash
# Restart backend to clear connection pool
pkill -f "nodemon"
cd frontend/backend && npm run dev
```

### Step 8: Check Frontend Network Tab
1. Open browser DevTools → Network tab
2. Try booking again
3. Look for `POST /immigration-simulation/book`
4. Check:
   - **Request payload:** Should include `scheduledDate` and `voicePreference`
   - **Response status:** Should be 200 (not 400)
   - **Response body:** Check error message if 400

### Step 9: Verify Service Code
Check that `immigrationSimulationService.js` line 253 has:
```javascript
voicePreference: voicePreference || questionsDataStored.voiceId || 'france_female_1',
```

## Common Errors and Fixes

### Error: "Unknown argument scheduledDate"
**Fix:**
1. Regenerate Prisma Client: `cd frontend/backend && npx prisma generate`
2. Sync to frontend: `npm run prisma:generate` (from frontend)
3. Restart both servers

### Error: "Unknown argument voicePreference"
**Fix:**
1. Same as above - Prisma Client out of sync

### Error: "cached plan must not change result type"
**Fix:**
1. Restart backend to clear connection pool
2. Wait 30 seconds for connections to refresh
3. Try again

### Error: 400 "Invalid token"
**Fix:**
- This is authentication, not schema issue
- Check if user is logged in
- Check token in localStorage

### Error: 500 "Database error"
**Fix:**
1. Check backend logs for specific error
2. Verify database connection
3. Check if migrations are applied

## Quick Fix Command Sequence

If booking fails, run these in order:

```bash
# 1. Regenerate and sync Prisma Client
cd "/home/gotti/Desktop/final defense./frontend"
npm run prisma:generate

# 2. Rebuild backend
cd backend
npm run build

# 3. Restart backend
pkill -f "nodemon"
npm run dev > /tmp/backend.log 2>&1 &

# 4. Restart frontend (in separate terminal)
cd ..
pkill -f "next dev"
npm run dev
```

## Success Indicators

✅ Booking works if you see:
- `POST /immigration-simulation/book` returns 200
- Response includes `{ success: true, data: { id: "...", ... } }`
- No "Unknown argument" errors in logs
- Simulation appears in history page

## What to Tell Me If It Still Fails

1. **Exact error message** from browser console
2. **Backend log snippet** (last 20 lines with error)
3. **Network tab details:**
   - Request URL
   - Request payload
   - Response status
   - Response body
4. **Output of Step 4 test** (direct Prisma create test)


## ✅ What Was Added to Schema

### 1. `scheduledDate DateTime?` ✅
- **Purpose:** Scheduled date for the simulation
- **Frontend Requirement:** Required by all pages
- **Status:** ✅ Added and working

### 2. `voicePreference String?` ✅
- **Purpose:** Voice ID (e.g., 'france_male_1', 'quebec_female_1')
- **Frontend Requirement:** REQUIRED by 2 pages
- **Status:** ✅ Added and working

### 3. `updatedAt DateTime @updatedAt` ✅
- **Purpose:** Track when record is modified (useful for audit/debugging)
- **Comparison:** VoiceSimulation has this field
- **Status:** ✅ Added for consistency

## Will Booking Work Now?

**YES, booking should work now** because:
1. ✅ All required fields are in the schema
2. ✅ Prisma Client regenerated with new fields
3. ✅ Frontend Prisma Client synced
4. ✅ Service code updated to use dedicated fields
5. ✅ Database columns added

## If Booking Still Doesn't Work - Troubleshooting Steps

### Step 1: Verify Servers Are Restarted
```bash
# Check if backend is running
ps aux | grep "nodemon\|ts-node" | grep -v grep

# Check if frontend is running  
ps aux | grep "next dev" | grep -v grep

# If not running, restart:
cd frontend/backend && npm run dev
cd frontend && npm run dev
```

### Step 2: Verify Prisma Client Has New Fields
```bash
# Check backend Prisma Client
grep -A 5 "voicePreference" frontend/backend/node_modules/.prisma/client/index.d.ts | head -10

# Check frontend Prisma Client
grep -A 5 "voicePreference" frontend/node_modules/.prisma/client/index.d.ts | head -10

# Both should show: voicePreference?: string | null
```

### Step 3: Check Database Columns Exist
```bash
cd frontend/backend
node -e "const { PrismaClient } = require('@prisma/client'); const p = new PrismaClient(); p.\$queryRaw\`SELECT column_name FROM information_schema.columns WHERE table_name = 'immigration_simulations' AND column_name IN ('scheduledDate', 'voicePreference', 'updatedAt')\`.then(r => { console.log('Columns:', r); p.\$disconnect(); process.exit(0); });"
```

Expected output:
```
Columns: [
  { column_name: 'scheduledDate' },
  { column_name: 'voicePreference' },
  { column_name: 'updatedAt' }
]
```

### Step 4: Test Prisma Create Directly
```bash
cd frontend/backend
node -e "
const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p.immigrationSimulation.create({
  data: {
    userId: 'test-user',
    country: 'CANADA',
    immigrationType: 'skilled_worker',
    level: 'B1',
    status: 'SCHEDULED',
    scheduledDate: new Date('2025-11-20T10:00:00Z'),
    voicePreference: 'france_male_1',
    personalInfo: '{}',
    questions: '[]',
    responses: '{}',
    currentQuestionIndex: 0,
    duration: 300
  }
}).then(r => {
  console.log('✅ SUCCESS! ID:', r.id);
  return p.immigrationSimulation.delete({ where: { id: r.id } });
}).then(() => {
  p.\$disconnect();
  process.exit(0);
}).catch(e => {
  console.error('❌ ERROR:', e.message);
  p.\$disconnect();
  process.exit(1);
});
"
```

**If this test fails:**
- Error shows which field is missing
- Check Prisma Client generation
- Check database schema sync

### Step 5: Check Backend Logs
```bash
# Watch backend logs in real-time
tail -f /tmp/backend.log

# Or check recent errors
tail -100 /tmp/backend.log | grep -E "error|Error|ERROR|scheduledDate|voicePreference|Unknown argument"
```

**Look for:**
- "Unknown argument scheduledDate" → Prisma Client not regenerated
- "Unknown argument voicePreference" → Prisma Client not regenerated
- "cached plan must not change result type" → Database connection cache issue (restart backend)

### Step 6: Re-sync Prisma Clients
```bash
# From frontend directory
npm run prisma:generate

# Or manually:
cd frontend/backend && npx prisma generate
cd ../.. && rm -rf frontend/node_modules/.prisma
cp -r frontend/backend/node_modules/.prisma frontend/node_modules/
```

### Step 7: Clear Database Connection Cache
```bash
# Restart backend to clear connection pool
pkill -f "nodemon"
cd frontend/backend && npm run dev
```

### Step 8: Check Frontend Network Tab
1. Open browser DevTools → Network tab
2. Try booking again
3. Look for `POST /immigration-simulation/book`
4. Check:
   - **Request payload:** Should include `scheduledDate` and `voicePreference`
   - **Response status:** Should be 200 (not 400)
   - **Response body:** Check error message if 400

### Step 9: Verify Service Code
Check that `immigrationSimulationService.js` line 253 has:
```javascript
voicePreference: voicePreference || questionsDataStored.voiceId || 'france_female_1',
```

## Common Errors and Fixes

### Error: "Unknown argument scheduledDate"
**Fix:**
1. Regenerate Prisma Client: `cd frontend/backend && npx prisma generate`
2. Sync to frontend: `npm run prisma:generate` (from frontend)
3. Restart both servers

### Error: "Unknown argument voicePreference"
**Fix:**
1. Same as above - Prisma Client out of sync

### Error: "cached plan must not change result type"
**Fix:**
1. Restart backend to clear connection pool
2. Wait 30 seconds for connections to refresh
3. Try again

### Error: 400 "Invalid token"
**Fix:**
- This is authentication, not schema issue
- Check if user is logged in
- Check token in localStorage

### Error: 500 "Database error"
**Fix:**
1. Check backend logs for specific error
2. Verify database connection
3. Check if migrations are applied

## Quick Fix Command Sequence

If booking fails, run these in order:

```bash
# 1. Regenerate and sync Prisma Client
cd "/home/gotti/Desktop/final defense./frontend"
npm run prisma:generate

# 2. Rebuild backend
cd backend
npm run build

# 3. Restart backend
pkill -f "nodemon"
npm run dev > /tmp/backend.log 2>&1 &

# 4. Restart frontend (in separate terminal)
cd ..
pkill -f "next dev"
npm run dev
```

## Success Indicators

✅ Booking works if you see:
- `POST /immigration-simulation/book` returns 200
- Response includes `{ success: true, data: { id: "...", ... } }`
- No "Unknown argument" errors in logs
- Simulation appears in history page

## What to Tell Me If It Still Fails

1. **Exact error message** from browser console
2. **Backend log snippet** (last 20 lines with error)
3. **Network tab details:**
   - Request URL
   - Request payload
   - Response status
   - Response body
4. **Output of Step 4 test** (direct Prisma create test)

