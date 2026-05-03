# Twilio "Number Not Reachable" — Complete Fix Guide
## Your Number: +1 252 769 4092

---

## Why calls fail — ALL possible causes

### 1. Trial account restriction (MOST COMMON)
Twilio **trial accounts** can ONLY call/receive calls from **verified numbers**.
- Calls from unverified numbers → "Not reachable" or busy signal
- **Fix:** Verify the caller's number in Twilio Console → Verified Caller IDs
- OR: Upgrade to a paid Twilio account ($20 credit is enough to start)

### 2. Webhook URL is localhost or offline
Twilio makes an HTTP POST to your webhook when a call comes in.
If the URL is `http://localhost:8080/twilio/voice` → Twilio CANNOT reach it.
- **Fix:** Deploy to Railway → get a public URL
- Your Railway URL: `https://web-production-fe0cfe.up.railway.app`

### 3. Webhook URL not configured in Twilio
Go to: https://console.twilio.com
→ Phone Numbers → Manage → Active Numbers → +1 252 769 4092
→ Voice & Fax → "A Call Comes In"
Set:
- **URL:** `https://web-production-fe0cfe.up.railway.app/twilio/voice`
- **Method:** HTTP POST
→ Save

### 4. Railway server is sleeping (free tier)
Railway free tier sleeps after inactivity. Twilio times out waiting.
- **Fix:** Use Railway's paid plan, OR ping the server every 5 min with UptimeRobot (free)
- UptimeRobot URL to monitor: `https://web-production-fe0cfe.up.railway.app/health`

### 5. TwiML response errors
Your `/twilio/voice` endpoint must return valid TwiML XML.
Check the backend logs in Railway for 500 errors.
Expected response format:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Gather input="speech" action="/twilio/process" method="POST"
          speechTimeout="auto" language="en-IN">
    <Say voice="Polly.Aditi">Welcome to City General Hospital.</Say>
  </Gather>
</Response>
```

### 6. Content-Type header missing
Your backend must return `Content-Type: text/xml` for TwiML responses.
Check your Python handler sets this header.

### 7. Twilio webhook signature validation
If you added `TWILIO_AUTH_TOKEN` validation, Twilio signs every request.
Signature fails → your server returns 403 → Twilio says "not reachable".
**Fix for now:** Disable signature validation in development.

---

## Step-by-step fix

```
Step 1: Go to https://console.twilio.com
Step 2: Phone Numbers → Manage → Active Numbers → +1 252 769 4092
Step 3: Under "Voice & Fax":
        A Call Comes In: Webhook
        URL: https://web-production-fe0cfe.up.railway.app/twilio/voice
        Method: HTTP POST
Step 4: Save

Step 5: Test by calling +1 252 769 4092 from a VERIFIED number
        (or upgrade Twilio account to remove verification requirement)

Step 6: Check Railway logs for errors during the call
```

---

## Test your webhook manually

```bash
curl -X POST https://web-production-fe0cfe.up.railway.app/twilio/voice \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "CallSid=TEST123&From=+10000000000"
```
Should return XML starting with `<?xml version="1.0"`.

---

## Railway environment variables needed

```
PORT=8080
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

---

## Twilio trial account limitations

| Feature | Trial | Paid |
|---------|-------|------|
| Receive calls | Only from verified numbers | Anyone |
| Make calls | Only to verified numbers | Anyone |
| Outbound SMS | Only to verified numbers | Anyone |
| TTS voice | Polly.Aditi available | Full library |
| Monthly cost | Free | ~$1/month/number |
| Per-minute cost | ~$0.013/min | ~$0.013/min |

**Recommendation:** Upgrade with $20 credit — enough for thousands of calls.

---

## Language-specific Twilio voice config

```xml
<!-- English (Indian) -->
<Say voice="Polly.Aditi" language="en-IN">...</Say>

<!-- Hindi -->
<Say voice="Polly.Aditi" language="hi-IN">...</Say>

<!-- Kannada — use English voice, Kannada text renders phonetically -->
<Say voice="Polly.Aditi" language="kn-IN">...</Say>

<!-- Speech recognition -->
<Gather input="speech" language="en-IN" speechTimeout="auto">
```
