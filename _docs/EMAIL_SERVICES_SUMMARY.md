# Email Services - Complete Messaging Tasks Summary

## Overview
All email services available in the EmailService class for sending notifications to users.

---

## 📧 **Complete List of Email Services**

### 1. **Welcome Email** (`sendWelcomeEmail`)
- **Purpose**: Sent to new users when their account is created
- **Trigger**: User registration
- **Content**:
  - Welcome message
  - Platform features overview
  - Login instructions
  - Getting started guide
- **Data Required**: `firstName`, `lastName`, `email`, `loginUrl`

---

### 2. **Course Enrollment Email** (`sendCourseEnrollmentEmail`)
- **Purpose**: Confirmation when a student enrolls in a course
- **Trigger**: Course enrollment
- **Content**:
  - Enrollment confirmation
  - Course details (name, instructor)
  - Access link to course
  - Next steps
- **Data Required**: `firstName`, `email`, `courseName`, `courseUrl`, `instructorName`

---

### 3. **Live Session Reminder Email** (`sendLiveSessionReminderEmail`)
- **Purpose**: Reminder sent 1 hour before a live session starts
- **Trigger**: Scheduled live session reminder (1 hour before)
- **Content**:
  - Session details (title, date, time, duration)
  - Preparation tips
  - Join URL
- **Data Required**: `firstName`, `email`, `sessionTitle`, `sessionDate`, `sessionTime`, `joinUrl`, `duration`

---

### 4. **Test Results Email** (`sendTestResultsEmail`)
- **Purpose**: Send test results and scores to students
- **Trigger**: Test completion
- **Content**:
  - Test score and percentage
  - Level achieved
  - Personalized recommendations
  - Performance feedback
- **Data Required**: `firstName`, `email`, `testName`, `score`, `totalQuestions`, `percentage`, `level`, `recommendations[]`

---

### 5. **Voice Simulation Booking Email** (`sendVoiceSimulationBookingEmail`)
- **Purpose**: Confirmation when a voice simulation is booked
- **Trigger**: Voice simulation booking creation
- **Content**:
  - Booking confirmation
  - Scheduled date and time
  - Voice preference (Male/Female)
  - Duration
  - Preparation tips
- **Data Required**: `firstName`, `email`, `scheduledDate`, `voicePreference`, `duration`

---

### 6. **Voice Simulation Reminder Email** (`sendVoiceSimulationReminderEmail`)
- **Purpose**: Reminder sent 30 minutes before voice simulation
- **Trigger**: 30 minutes before scheduled simulation
- **Content**:
  - Urgent reminder notice
  - Scheduled time
  - Direct access link with temporary token (valid 2 hours)
  - Last-minute checklists
- **Data Required**: `firstName`, `email`, `scheduledDate`, `simulationId`, `userId`
- **Special Feature**: Includes temporary token for direct access (no login required)

---

### 7. **Voice Simulation Results Email** (`sendVoiceSimulationResultsEmail`)
- **Purpose**: Send detailed voice simulation results
- **Trigger**: Voice simulation completion
- **Content**:
  - Overall score (0-100)
  - Detailed scores: Fluency, Grammar, Vocabulary, Pronunciation, Coherence
  - Personalized feedback
  - Recommendations for improvement
- **Data Required**: `firstName`, `email`, `overallScore`, `fluencyScore`, `grammarScore`, `vocabularyScore`, `pronunciationScore`, `coherenceScore`, `feedback`, `completedAt`

---

### 8. **Immigration Simulation Confirmation Email** (`sendImmigrationSimulationConfirmationEmail`)
- **Purpose**: Confirmation when immigration simulation is booked
- **Trigger**: Immigration simulation booking
- **Content**:
  - Booking confirmation
  - Country and immigration type
  - Scheduled date
  - Direct access link with temporary token (valid 24 hours)
  - Preparation guidelines
- **Data Required**: `firstName`, `email`, `country`, `immigrationType`, `scheduledDate`, `simulationId`, `userId`
- **Special Feature**: Includes temporary token for direct access (no login required)

---

### 9. **Immigration Simulation Reminder Email** (`sendImmigrationSimulationReminderEmail`)
- **Purpose**: Reminder sent 30 minutes before immigration simulation
- **Trigger**: 30 minutes before scheduled simulation
- **Content**:
  - Urgent reminder
  - Country and type details
  - Scheduled time
  - Direct access link with temporary token (valid 2 hours)
  - Pre-simulation checklist
- **Data Required**: `firstName`, `email`, `country`, `immigrationType`, `scheduledDate`, `simulationId`, `userId`
- **Special Feature**: Includes temporary token for direct access (no login required)

---

### 10. **Immigration Simulation Results Email** (`sendImmigrationSimulationResultsEmail`)
- **Purpose**: Send immigration simulation results
- **Trigger**: Immigration simulation completion
- **Content**:
  - Final score
  - Detailed evaluation
  - Feedback and recommendations
  - Next steps for improvement
- **Data Required**: `firstName`, `email`, `country`, `immigrationType`, `finalScore`, `feedback`, `completedAt`, `simulationId`

---

### 11. **One-on-One Session Email** (`sendOneOnOneSessionEmail`) ⭐ **MESSAGING RELATED**
- **Purpose**: Send secure session invitation to student via email
- **Trigger**: Admin/Manager creates a one-on-one session with a student
- **Content**:
  - Session invitation
  - Instructor name
  - Session details (title, date, time, duration)
  - **Secure link** (with JWT token, expires in 1.5 hours)
  - Privacy notice
- **Data Required**: `firstName`, `email`, `sessionTitle`, `instructorName`, `sessionDate`, `sessionTime`, `secureLink`, `duration`
- **Secure Link Format**: `http://localhost:3000/session/{JWT_TOKEN}`
- **Token Expiration**: 1.5 hours (90 minutes)

---

## 📋 **Email Services Usage in Messages Routes**

### Where One-on-One Session Emails Are Sent:

1. **`/api/messages/create-secure-session`** (POST)
   - Route: Line 1208-1374 in `messages.ts`
   - Calls: `EmailService.sendOneOnOneSessionEmail()`
   - When: Admin/Manager creates a secure one-on-one session
   - Email includes: Secure link with JWT token (1.5 hour expiration)

2. **`/api/messages/create-direct-session`** (POST)
   - Route: Line 1381-1544 in `messages.ts`
   - Calls: `EmailService.sendOneOnOneSessionEmail()`
   - When: Admin/Manager creates a direct one-on-one session
   - Email includes: Secure link with JWT token (1.5 hour expiration)

---

## 🔐 **Secure Link Generation for Messaging**

### Token Details:
- **Service**: `SecureSessionService.generateSecureToken()`
- **Type**: JWT (JSON Web Token)
- **Expiration**: 1.5 hours (5400 seconds)
- **Payload**:
  ```json
  {
    "sessionId": "session-id",
    "studentId": "student-id",
    "type": "one-on-one-session",
    "iat": 1234567890,
    "exp": 1234573290  // iat + 5400 seconds
  }
  ```

### Link Format:
```
http://localhost:3000/session/{JWT_TOKEN}
```

### Validation Endpoint:
- **Route**: `GET /api/messages/validate-secure-session/:token`
- **Function**: Validates token, checks expiration, returns session details

---

## 📊 **Summary Statistics**

| Email Type | Used in Messaging | Has Secure Link | Token Expiration |
|------------|-------------------|-----------------|------------------|
| Welcome Email | ❌ | ❌ | N/A |
| Course Enrollment | ❌ | ❌ | N/A |
| Live Session Reminder | ❌ | ❌ | N/A |
| Test Results | ❌ | ❌ | N/A |
| Voice Simulation Booking | ❌ | ❌ | N/A |
| Voice Simulation Reminder | ❌ | ✅ (2 hours) | 2 hours |
| Voice Simulation Results | ❌ | ❌ | N/A |
| Immigration Simulation Confirmation | ❌ | ✅ (24 hours) | 24 hours |
| Immigration Simulation Reminder | ❌ | ✅ (2 hours) | 2 hours |
| Immigration Simulation Results | ❌ | ❌ | N/A |
| **One-on-One Session** | ✅ | ✅ (1.5 hours) | **1.5 hours** |

---

## 🎯 **Focus: Messaging-Related Email**

The only email service directly related to the messaging feature is:

**`sendOneOnOneSessionEmail`** - Sends secure session invitation to students with a link that expires in 1.5 hours.

---

## ✅ **All Email Services Status**

All 11 email services are properly configured and ready to use. The One-on-One Session email is specifically used for messaging-related notifications when instructors create private sessions with students.

