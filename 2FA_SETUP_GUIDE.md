# Two-Factor Authentication (2FA) Setup Guide

## Overview
Email-based 2FA has been added to the security settings. Users can enable it to add an extra layer of protection to their accounts.

## Features
- **Email-Based 2FA**: Verification codes sent via email
- **6-Digit Codes**: Time-sensitive codes that expire in 10 minutes
- **Toggle On/Off**: Users can enable/disable from settings page
- **No Impact on Core System**: 2FA is optional and doesn't affect existing login flow

## Database Setup

The 2FA feature requires two new tables. Please create them in your Supabase dashboard:

### 1. Create `two_factor_auth` table

```sql
CREATE TABLE public.two_factor_auth (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  is_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

CREATE INDEX idx_two_factor_auth_user_id ON public.two_factor_auth(user_id);
CREATE INDEX idx_two_factor_auth_is_enabled ON public.two_factor_auth(is_enabled);

ALTER TABLE public.two_factor_auth ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can only see their own 2FA settings
CREATE POLICY "users_can_view_own_2fa" ON public.two_factor_auth
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "users_can_update_own_2fa" ON public.two_factor_auth
  FOR UPDATE USING (auth.uid() = user_id);
```

### 2. Create `two_factor_codes` table

```sql
CREATE TABLE public.two_factor_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  code VARCHAR(6) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used BOOLEAN NOT NULL DEFAULT FALSE,
  used_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_two_factor_codes_user_id ON public.two_factor_codes(user_id);
CREATE INDEX idx_two_factor_codes_expires_at ON public.two_factor_codes(expires_at);
CREATE INDEX idx_two_factor_codes_used ON public.two_factor_codes(used);

ALTER TABLE public.two_factor_codes ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can only manage their own codes
CREATE POLICY "users_can_manage_own_2fa_codes" ON public.two_factor_codes
  FOR ALL USING (auth.uid() = user_id);
```

## File Structure

```
app/
├── dashboard/
│   └── settings/page.tsx          # Updated with 2FA UI
├── api/
│   ├── auth/
│   │   └── 2fa/
│   │       ├── enable/route.ts    # Send verification code
│   │       ├── verify/route.ts    # Verify code & enable 2FA
│   │       └── status/route.ts    # Check/disable 2FA status
│   └── email/
│       └── send-2fa-code/route.ts # Send email with code
```

## How It Works

1. **User Initiates 2FA**: User enters their email in settings and clicks "Send Verification Code"
2. **Code Generated**: 6-digit code is generated and stored in `two_factor_codes` table with 10-minute expiry
3. **Email Sent**: Code is sent to user's email (implement email service if needed)
4. **Code Verification**: User enters code, which is validated against the stored code
5. **2FA Enabled**: Once verified, `two_factor_auth.is_enabled` is set to true

## Email Integration

Currently, the 2FA email endpoint logs the code to console. To enable real emails, uncomment and configure one of these:

### Option 1: Resend (Recommended)
```typescript
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
await resend.emails.send({
  from: 'noreply@yourapp.com',
  to: email,
  subject: '2FA Verification Code',
  html: `Your code is: ${code}`
});
```

### Option 2: SendGrid
```typescript
import sgMail from '@sendgrid/mail';
sgMail.setApiKey(process.env.SENDGRID_API_KEY);
await sgMail.send({...});
```

### Option 3: Mailgun
```typescript
import mailgun from 'mailgun.js';
const mg = mailgun.client({...});
await mg.messages.create(...);
```

## Impact on Live System

✓ **No Breaking Changes**: 2FA is completely optional
✓ **Existing Logins Unaffected**: Current login flow works as before
✓ **Backwards Compatible**: Users who don't enable 2FA won't see any changes
✓ **Self-Contained**: All 2FA logic is isolated to settings page and new API routes

## Testing

1. Go to Dashboard → Settings
2. Click on "Security" tab
3. Look for "Two-Factor Authentication" section
4. Enter email and click "Send Verification Code"
5. Check console/email logs for the code
6. Enter code in the verification field
7. Click "Verify Code" to enable 2FA

## Next Steps

1. Create the database tables using the SQL above
2. Configure email service in `/app/api/email/send-2fa-code/route.ts`
3. Test the 2FA flow
4. Consider adding 2FA enforcement during login (optional enhancement)
