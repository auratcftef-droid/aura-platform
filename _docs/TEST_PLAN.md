# Test Plan - One-on-One Session System

## Prerequisites
- Backend running on `http://localhost:3001`
- Frontend running on `http://localhost:3000`
- Two browser windows/tabs (one for manager, one for student)
- Console open in both browsers (F12)

---

## TEST 1: Messages Page - No Infinite Reloading

### Steps:
1. Open `http://localhost:3000/messages` as STUDENT
2. Open browser console (F12)
3. Watch the Network tab and console
4. **Expected:** Page loads ONCE, no constant reloading
5. **Check:** Console should NOT show repeated `fetchContacts` calls

### ✅ PASS Criteria:
- Page loads once
- No infinite reload loop
- Console shows contacts loaded once

---

## TEST 2: Manager Creates Call - Notification Sent

### Steps (Manager Side):
1. Login as MANAGER/ADMIN
2. Go to `/admin/messages` or `/manager/messages`
3. Select a STUDENT contact
4. Click video call button
5. Open browser console

### Expected (Manager Console):
```
✅ Direct session created
✅ PUSHER NOTIFICATION SENT SUCCESSFULLY TO: [studentId]
```

### ✅ PASS Criteria:
- Session created successfully
- Backend logs show Pusher notification sent
- Manager redirected to session page

---

## TEST 3: Student Receives Notification

### Steps (Student Side):
1. Login as STUDENT
2. Go to ANY page (home, courses, tests, etc.) - NOT just messages
3. Keep browser console open
4. Wait for manager to create call

### Expected (Student Console):
```
🎉 GlobalCallNotification: VIDEO-CALL-INCOMING EVENT RECEIVED
✅ GlobalCallNotification: Showing notification card for one-on-one session
💾 GlobalCallNotification: Stored session data in localStorage
```

### Expected (Student UI):
- Browser notification popup appears (if permission granted)
- In-app notification modal appears on ANY page
- Shows instructor name and "Session privée 1-on-1 disponible"

### ✅ PASS Criteria:
- Notification appears on ANY page (not just messages)
- Browser notification popup works
- In-app modal shows correctly
- localStorage has `pendingSessionId` and `pendingSessionLink`

---

## TEST 4: Student Accepts Call - Auto-Starts Session

### Steps (Student Side):
1. Click "Accept" button on notification modal
2. Watch console and page

### Expected (Student Console):
```
✅ Auto-starting session from notification card (direct call)
```

### Expected (Student UI):
- Redirects to `/session/[token]`
- Session starts IMMEDIATELY (no "rejoindre la session" card)
- Video call interface appears directly
- NO permission error

### ✅ PASS Criteria:
- No "rejoindre la session" card shown
- Session starts automatically
- No "Vous n'avez pas l'autorisation" error
- Video call interface appears

---

## TEST 5: Student Clicks Link Directly - Shows Join Card

### Steps (Student Side):
1. Clear localStorage: `localStorage.clear()`
2. Click session link directly (from email or message)
3. Watch page

### Expected (Student UI):
- Shows "rejoindre la session" card
- Shows session details
- Has "Rejoindre la Session" button
- Clicking button starts session

### ✅ PASS Criteria:
- Join card appears (not auto-start)
- Can manually start session
- No errors

---

## TEST 6: Permission Check - No Error for Students

### Steps:
1. Student joins via secure link (from notification or direct)
2. Watch console for errors

### Expected (Student Console):
```
✅ Joining existing session (no permission check needed)
Initializing one-on-one Agora call...
✅ Successfully joined Agora channel
```

### ❌ Should NOT See:
- "Vous n'avez pas l'autorisation d'appeler cette personne"
- Permission errors
- Access denied errors

### ✅ PASS Criteria:
- No permission errors
- Session joins successfully
- Console shows "Joining existing session"

---

## TEST 7: Agora Connection - No DISCONNECTING Errors

### Steps:
1. Both manager and student join session
2. Watch console for Agora errors

### Expected (Both Consoles):
```
✅ Successfully joined Agora channel
✅ Tracks published successfully
One-on-one call initialized - waiting for participant...
```

### ❌ Should NOT See:
- "Cannot publish tracks. Connection state: DISCONNECTING"
- "PeerConnection already disconnected"
- "Cannot read properties of undefined (reading 'catch')"

### ✅ PASS Criteria:
- No DISCONNECTING state errors
- Tracks publish successfully
- Connection established properly

---

## TEST 8: Both Participants Connect and Communicate

### Steps:
1. Manager joins session
2. Student joins session
3. Check status display

### Expected (Both Sides):
- Status shows "Waiting for participant..." initially
- When other joins, status changes to "Connected"
- Both can see each other (if cameras enabled)
- Both can hear each other (if microphones enabled)
- Chat works

### ✅ PASS Criteria:
- Status updates correctly
- Both participants can communicate
- No false "Connected" status before remote joins

---

## TEST 9: User Identification - Correct Names Displayed

### Steps:
1. Manager joins - check what name is shown
2. Student joins - check what name is shown

### Expected:
- Manager sees: "Call with [Student Name]"
- Student sees: "Call with [Manager Name]"
- Each sees the OTHER participant's name (not their own)

### ✅ PASS Criteria:
- Manager doesn't see "Call with [Manager Name]"
- Student doesn't see "Call with [Student Name]"
- Each sees the other participant correctly

---

## TEST 10: Pusher Unavailable - App Still Works

### Steps:
1. Disable Pusher (or let it fail)
2. Try to use the app

### Expected:
- Console shows: `⚠️ Pusher unavailable - continuing without real-time features`
- App continues to work
- No breaking errors
- Can still join sessions (just no real-time notifications)

### ✅ PASS Criteria:
- App doesn't crash
- Warning only (not error)
- Can still use features

---

## Quick Test Checklist

Run through this quickly:

- [ ] Messages page loads once (no reload loop)
- [ ] Manager creates call → Backend sends notification
- [ ] Student receives notification on ANY page
- [ ] Student accepts → Auto-starts session (no join card)
- [ ] Student clicks link → Shows join card
- [ ] No permission errors for students
- [ ] No Agora DISCONNECTING errors
- [ ] Both participants connect successfully
- [ ] Correct names displayed (each sees other)
- [ ] Pusher unavailable doesn't break app

---

## Debug Commands

### Check localStorage (Student):
```javascript
console.log('pendingSessionId:', localStorage.getItem('pendingSessionId'));
console.log('pendingSessionLink:', localStorage.getItem('pendingSessionLink'));
```

### Check Pusher Connection:
```javascript
// In console
window.pusher?.connection.state // Should be 'connected'
```

### Check Agora Connection:
```javascript
// In OneOnOneVideoCall component console
client.connectionState // Should be 'CONNECTED'
```

---

## Common Issues & Solutions

### Issue: Messages page still reloading
**Check:** Look for `fetchContacts` being called repeatedly in console
**Fix:** Ensure useEffect dependency array is empty `[]`

### Issue: Student not receiving notification
**Check:** 
- Backend logs show Pusher notification sent?
- Student console shows Pusher subscription succeeded?
- `private-${userId}` channel subscribed?

### Issue: Permission error still appears
**Check:**
- Is `sessionId` being passed to OneOnOneVideoCall?
- Console shows "Joining existing session"?
**Fix:** Ensure session page passes `sessionId` prop

### Issue: Agora DISCONNECTING error
**Check:**
- Connection state before publishing tracks
- Wait time for connection
**Fix:** Ensure connection state is checked properly

---

**Last Updated:** All fixes applied - Ready for testing!










