# 🔍 ERROR 400 ANALYSIS - POST /voice-simulation/end

## ❌ **The Error**

```
❌ API Error: POST /voice-simulation/end/cmi5qqwuz000312sr9pbtx9n2 - Status: 400
❌ POST Error: Object
❌ Backend end call error: Object
```

## 🎯 **What This Means**

**Status 400** = Bad Request - The backend rejected the request because something is wrong with the data.

The frontend is showing "Object" because it's not extracting the error message properly. The actual error message is inside the response object.

---

## 🔍 **Possible Error Messages (from backend code)**

Based on `voiceSimulationService.ts`, the backend can throw these errors:

### **1. "Simulation not found"**
- **Cause:** Simulation ID doesn't exist in database
- **Fix:** Check if simulation exists

### **2. "No active VAPI call found for this simulation"**
- **Cause:** No callId found in:
  - Request body (`callIdOverride`)
  - Active session (`session?.callId`)
  - Database (`simulation.vapiSessionId`)
- **Fix:** Ensure callId is captured and sent

### **3. "Invalid callId: received placeholder ID 'web-call-...'"**
- **Cause:** Backend received `web-call-...` placeholder instead of real UUID
- **Fix:** Frontend must capture real callId from SDK

### **4. "Invalid callId format: expected UUID (e.g., '019a9a64-...') or 'call_...' but got '...'"
- **Cause:** callId is neither UUID format nor `call_...` format
- **Fix:** Ensure callId is valid format

---

## 🔧 **How to See the Actual Error**

### **Option 1: Browser Console**
Open browser console and look for the full error object:
```javascript
// The error should show:
{
  success: false,
  message: "Actual error message here"
}
```

### **Option 2: Network Tab**
1. Open DevTools → Network tab
2. Find `POST /voice-simulation/end/cmi5qqwuz000312sr9pbtx9n2`
3. Click on it
4. Go to "Response" tab
5. See the actual error message

### **Option 3: Backend Logs**
Check backend logs for:
```
🛑 endSimulation called: { simulationId: '...', callIdOverride: '...' }
🔍 CallId resolution: { ... }
```

---

## 🎯 **Most Likely Cause**

Based on our fixes, the **most likely cause** is:

**"Invalid callId: received placeholder ID 'web-call-...'"**

This means:
1. ✅ Frontend called `vapi.start()`
2. ❌ Frontend never captured the real UUID callId
3. ❌ Frontend sent `web-call-...` or `null` to backend
4. ❌ Backend rejected it

---

## 🔍 **How to Diagnose**

### **Step 1: Check Browser Console**
Look for these logs when starting the call:
- `📞 VAPI call started event received` - Did this fire?
- `✅ Valid callId extracted from call-start event` - Did this appear?
- `POST /voice-simulation/update-call-id` - Did this succeed?

### **Step 2: Check Network Tab**
1. Filter by "update-call-id"
2. Did `POST /voice-simulation/update-call-id/:id` succeed?
3. What was the request body? (should have `{ callId: "019a9a64-..." }`)

### **Step 3: Check What Was Sent to /end**
1. Find `POST /voice-simulation/end/:id` in Network tab
2. Check "Payload" tab
3. What is the `callId` value?
   - `null` = No callId captured
   - `web-call-...` = Placeholder (bad)
   - `019a9a64-...` = Real UUID (good)

---

## ✅ **What to Do**

### **If callId is `null` or `web-call-...`:**
1. **Check if SDK captured callId:**
   - Open browser console
   - Look for `📞 VAPI call started event received`
   - Check if it contains a callId

2. **Check if update-call-id was called:**
   - Network tab → Filter "update-call-id"
   - Did it return 200?

3. **Check SDK errors:**
   - Console for Vapi SDK errors
   - Network tab for WebSocket failures

### **If callId is a real UUID but still fails:**
1. Check backend logs for the exact error
2. Verify UUID format is correct (36 chars with dashes)
3. Check if backend code was rebuilt after our fixes

---

## 🚀 **Quick Fix to See Error Message**

Update frontend error handling to show the actual message:

```typescript
// In page.tsx, line 328
console.error('❌ Backend end call error:', response);
// Add this:
console.error('❌ Error details:', {
  message: response.error?.message || response.message,
  data: response.data,
  fullResponse: response
});
```

This will show the actual error message in the console.

---

## 📊 **Summary**

**Error:** 400 Bad Request  
**Meaning:** Backend rejected the request  
**Most Likely Cause:** Invalid or missing callId  
**Next Step:** Check browser console/network tab to see actual error message

