# Email Verification Guide

## How to Verify Emails Are Being Sent

### 1. **Real-Time Log Monitoring**

Watch backend logs in real-time for email activity:

```bash
# Watch all email-related logs
tail -f /tmp/backend.log | grep -E 'EmailService|email|confirmation|cancellation|sent successfully|Failed to send'

# Or watch all logs
tail -f /tmp/backend.log
```

**Look for these log messages:**

**✅ Success indicators:**
- `📧 EmailService.sendEmail: Attempting to send email...`
- `✅ EmailService.sendEmail: Email sent successfully!`
- `✅ Immigration booking confirmation email sent successfully to: [email]`
- `✅ Immigration cancellation email sent successfully to: [email]`

**❌ Failure indicators:**
- `❌ EmailService.sendEmail: Failed to send email`
- `❌ Error sending booking confirmation email:`
- `❌ Error sending cancellation email:`

---

### 2. **Test Email Endpoint**

Test email sending directly using the test endpoint:

**Test Confirmation Email:**
```bash
curl -X POST http://localhost:3001/api/immigration-simulation/test-email \
  -H 'Content-Type: application/json' \
  -d '{"email":"your-email@example.com","type":"confirmation"}'
```

**Test Cancellation Email:**
```bash
curl -X POST http://localhost:3001/api/immigration-simulation/test-email \
  -H 'Content-Type: application/json' \
  -d '{"email":"your-email@example.com","type":"cancellation"}'
```

**Expected Response (Success):**
```json
{
  "success": true,
  "message": "Test confirmation email sent successfully to your-email@example.com",
  "email": "your-email@example.com"
}
```

---

### 3. **Check Your Email Inbox**

1. **Check Spam/Junk folder** - Emails might be filtered
2. **Check the "from" address** - Should be from `periclesngon01@gmail.com` or configured `EMAIL_FROM_ADDRESS`
3. **Subject lines:**
   - Confirmation: `Confirmation : Simulation d'immigration [Country]`
   - Cancellation: `Annulation : Simulation d'immigration [Country]`

---

### 4. **Verify SMTP Connection**

Test if SMTP server is reachable:

```bash
cd frontend/backend
node -e "
const nodemailer = require('nodemailer');
require('dotenv').config();
const transporter = nodemailer.createTransport({
  host: process.env.TWILIO_SMTP_HOST,
  port: parseInt(process.env.TWILIO_SMTP_PORT),
  secure: false,
  auth: {
    user: process.env.TWILIO_SMTP_USER,
    pass: process.env.TWILIO_SMTP_PASS
  }
});
transporter.verify(function(error, success) {
  if (error) {
    console.log('❌ SMTP Error:', error.message);
  } else {
    console.log('✅ SMTP Server is ready to send emails');
  }
});
"
```

---

### 5. **Check Backend Logs After Actions**

**After Booking:**
```bash
tail -50 /tmp/backend.log | grep -A 5 "createImmigrationSession\|booking confirmation"
```

**After Cancellation:**
```bash
tail -50 /tmp/backend.log | grep -A 5 "cancelSimulation\|cancellation email"
```

---

### 6. **Database Verification**

Check if email was attempted (check logs for email addresses):

```bash
# Check recent bookings
cd frontend/backend
node -e "
const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p.immigrationSimulation.findMany({
  take: 5,
  orderBy: { createdAt: 'desc' },
  select: { id: true, status: true, scheduledDate: true, createdAt: true }
}).then(sims => {
  console.log('Recent bookings:');
  sims.forEach(s => console.log(JSON.stringify(s, null, 2)));
  p.\$disconnect();
});
"
```

---

## Current Email Configuration

- **SMTP Host:** smtp.sendgrid.net
- **SMTP Port:** 587
- **SMTP User:** apikey
- **SMTP Pass:** ✅ Configured (69 characters)
- **From Address:** periclesngon01@gmail.com

---

## Troubleshooting

### If emails are not being sent:

1. **Check SMTP credentials** - Verify `.env` file has correct values
2. **Check backend logs** - Look for error messages
3. **Test SMTP connection** - Use verification script above
4. **Check SendGrid account** - Verify API key is valid and not expired
5. **Check email limits** - SendGrid has sending limits
6. **Check recipient email** - Make sure email address is valid

### Common Issues:

- **"Missing credentials"** - SMTP_USER or SMTP_PASS not set
- **"Connection timeout"** - SMTP server unreachable
- **"Authentication failed"** - Invalid API key
- **"Rate limit exceeded"** - Too many emails sent

---

## Email Sending Flow

1. **Booking Created** → `createImmigrationSession()` called
2. **Email Triggered** → `sendBookingConfirmation()` called
3. **EmailService** → `sendImmigrationSimulationConfirmationEmail()` called
4. **SMTP Send** → `transporter.sendMail()` called
5. **Log Result** → Success or error logged

1. **Cancellation** → `cancelSimulation()` called
2. **Email Triggered** → `sendImmigrationSimulationCancellationEmail()` called
3. **SMTP Send** → `transporter.sendMail()` called
4. **Log Result** → Success or error logged

