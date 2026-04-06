# 2FA Setup with Resend - Complete Guide

## ✅ What We've Done

Your 2FA infrastructure is already set up with:
- ✓ Database tables (`two_factor_auth`, `two_factor_codes`) created
- ✓ API endpoints ready (`/api/auth/2fa/enable`, `/api/auth/2fa/verify`, `/api/auth/2fa/status`)
- ✓ Settings page UI with 2FA form fields
- ✓ Resend email integration added to the send endpoint

## 📋 Setup Steps (Resend Free Tier)

### Step 1: Create Resend Account
1. Visit **https://resend.com**
2. Click "Sign Up" and create a free account
3. Verify your email
4. Go to **Dashboard → API Keys**
5. Copy your **API Key** (format: `re_xxxxxxxxxxxxxxxxxxxx`)
6. **Free tier includes: 100 emails/day**

### Step 2: Add Environment Variable to Vercel

#### Option A: Local Development (.env.local)
Create or update `/vercel/share/v0-project/.env.local`:
```
RESEND_API_KEY=re_your_api_key_here
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

#### Option B: Vercel Production
1. Go to your **Vercel Project → Settings → Environment Variables**
2. Add new variable:
   - **Name:** `RESEND_API_KEY`
   - **Value:** `re_your_api_key_here`
   - **Environments:** Select Production, Preview, Development
3. Click "Save"
4. Redeploy for changes to take effect

### Step 3: Verify Domain (Optional but Recommended)

For production, add your domain to Resend:
1. Go to **Resend Dashboard → Domains**
2. Click "Add Domain"
3. Enter your domain (e.g., `bittrading.com`)
4. Follow DNS setup instructions
5. Update email "from" address in `/app/api/auth/2fa/enable/route.ts` line 79:
   ```typescript
   from: 'noreply@bittrading.com', // Your verified domain
   ```

**For now (free tier testing):** Use `noreply@resend.dev` (default sender)

### Step 4: Update Sender Email (if needed)

Edit `/vercel/share/v0-project/app/api/auth/2fa/enable/route.ts` line 79:

```typescript
// Option 1: Testing (works immediately)
from: 'onboarding@resend.dev',

// Option 2: After domain verification
from: 'noreply@your-domain.com',
```

## 🧪 How to Test

### Test in Development:
1. Run `npm run dev`
2. Go to Dashboard → Settings
3. Select "Security" tab
4. Enter your email in 2FA section
5. Click "Send Verification Code"
6. **Check terminal** for 6-digit code (logs when Resend fails - helpful for testing)
7. Or check your email inbox for the code
8. Enter the code and click "Verify Code"
9. 2FA should now be enabled

### Test in Production (Vercel):
1. Deploy to Vercel with RESEND_API_KEY env var set
2. Access your live site
3. Go to Settings → Security
4. Same steps as above
5. Code will arrive in your email via Resend

## 🔍 API Endpoints

### Send Verification Code
```
POST /api/auth/2fa/enable
Body: { "email": "user@example.com" }
Response: { "success": true, "expiresAt": "ISO timestamp" }
```

### Verify Code & Enable 2FA
```
POST /api/auth/2fa/verify
Body: { "code": "123456" }
Response: { "success": true, "message": "2FA enabled successfully" }
```

### Check 2FA Status
```
GET /api/auth/2fa/status
Response: { "is_enabled": true/false }
```

### Disable 2FA
```
POST /api/auth/2fa/status
Body: { "action": "disable" }
Response: { "success": true }
```

## 📊 Resend Free Tier Limits

- **100 emails/day** ✓
- **Unlimited contacts**
- **Basic analytics**
- **Support via email**
- **Sandbox domain:** `resend.dev`
- **Verified domains:** Add up to 3

## 🚀 Resend API Endpoint Used

The implementation uses the **official Resend API endpoint**:
```
POST https://api.resend.com/emails
Headers:
  - Content-Type: application/json
  - Authorization: Bearer {API_KEY}
```

This endpoint is **compatible with free tier** and works for all email types (verification codes, transactional emails, etc).

## ✨ Email Template

The verification code email includes:
- Beautiful HTML template
- 6-digit code prominently displayed
- 10-minute expiry warning
- Professional BitTrading branding
- Clear security notice

## 🐛 Troubleshooting

### "Email service not configured"
- ✓ Check `RESEND_API_KEY` is set in environment variables
- ✓ Redeploy after adding env var
- ✓ Verify key starts with `re_`

### Email not received
- ✓ Check spam/junk folder
- ✓ Verify email in settings matches your account email
- ✓ Check Resend dashboard for delivery status
- ✓ Free tier: Max 100/day - if exceeded, wait until next day

### Code verification fails
- ✓ Code expires after 10 minutes - generate new code
- ✓ Code is single-use only
- ✓ Check spaces/leading zeros in code

### Domain verification issues
- ✓ Only needed for production/custom domain
- ✓ Can test with `resend.dev` domain first
- ✓ See Resend docs for DNS setup

## 📝 Files Modified

- `/app/api/auth/2fa/enable/route.ts` - Added Resend integration
- Existing files unchanged:
  - `/app/api/auth/2fa/verify/route.ts` (works as-is)
  - `/app/api/auth/2fa/status/route.ts` (works as-is)
  - `/app/dashboard/settings/page.tsx` (UI ready)
  - Database tables already created

## 🎯 Next Steps

1. ✅ Get Resend API key
2. ✅ Add RESEND_API_KEY to environment
3. ✅ Test locally with `npm run dev`
4. ✅ Deploy to Vercel
5. ✅ Set env var in Vercel production
6. ✅ Test 2FA flow end-to-end
7. (Optional) Verify your domain for custom sender email

## 📞 Support

- **Resend Docs:** https://resend.com/docs
- **Resend API Reference:** https://resend.com/docs/api-reference/emails/send
- **Resend Dashboard:** https://dashboard.resend.com
