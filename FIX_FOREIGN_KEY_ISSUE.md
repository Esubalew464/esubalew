# Fix: Foreign Key Constraint Error

## Problem
```
insert or update on table "users" violates foreign key constraint "users_id_fkey"
```

This error occurs because the registration is trying to insert a user record into `public.users` but the `auth.users` record hasn't been properly created or synced yet.

## Root Cause
1. The `public.users` table has a foreign key: `id UUID PRIMARY KEY REFERENCES auth.users(id)`
2. When using `signUp()`, the auth user takes time to sync or isn't immediately available
3. The code tries to insert into `public.users` before the auth user is fully created

## Solution (3 Steps)

### Step 1: Run the Auth Trigger Fix SQL
Go to Supabase → SQL Editor → New Query and paste `/scripts/003_fix_auth_trigger.sql`

This creates:
- A trigger that automatically creates a `public.users` record when an auth user is created
- Proper RLS policies to allow authentication
- A function to sync the tables automatically

**Click Run** and wait for success.

### Step 2: Updated Registration Code
The registration route has been updated to use the Supabase Admin API:
- `adminClient.auth.admin.createUser()` instead of `signUp()`
- Sets `email_confirm: true` to skip email verification
- Automatically creates the auth user before inserting into `public.users`

This is already applied in `/app/api/auth/register/route.ts`

### Step 3: Test
```bash
npm run dev
# Go to http://localhost:3000/auth/signup
# Fill in the form and click "Create Account"
# Should work now! ✓
```

## How It Works Now

1. **Registration** → Creates auth user with Admin API + email confirmed
2. **Auth Trigger** → Automatically creates corresponding `public.users` record
3. **Foreign Key** → Is satisfied because both records exist in sync
4. **Trading Accounts** → Created successfully for the new user

## If It Still Doesn't Work

Try this quick fix in Supabase SQL Editor:

```sql
-- Drop and recreate the foreign key with DEFERRABLE option
ALTER TABLE public.users
DROP CONSTRAINT IF EXISTS "users_id_fkey";

ALTER TABLE public.users
ADD CONSTRAINT "users_id_fkey" 
FOREIGN KEY (id) 
REFERENCES auth.users(id) 
ON DELETE CASCADE 
DEFERRABLE INITIALLY DEFERRED;
```

Then try signup again.

## Files Modified
- `/app/api/auth/register/route.ts` - Uses Admin API now
- `/scripts/003_fix_auth_trigger.sql` - New trigger script (run in Supabase)
