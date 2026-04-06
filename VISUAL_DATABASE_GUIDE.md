# DATABASE CONNECTION - VISUAL GUIDE

## Current State
```
Your App
    ↓
API (auth/register)
    ↓
Supabase (Connected ✓)
    ↓
PostgreSQL Database
    ↓
❌ ERROR: Tables don't exist yet!
```

## What We Need To Do

### Stage 1: Create Tables ✓
```bash
# Run SQL Script 1
001_supabase_initial_setup.sql

Creates:
  - users table
  - trading_accounts table
  - trades table
  - chat tables
  - 2FA tables
  - transactions table
  - withdrawals table
  - deposits table
  - + more...
```

### Stage 2: Set Permissions ✓
```bash
# Run SQL Script 2
002_supabase_rls_policies.sql

Creates:
  - Security policies (RLS)
  - User permissions
  - Admin controls
  - Data isolation rules
```

### Result: Full Connection ✓
```
Your App
    ↓
API (auth/register)
    ↓
Supabase (Connected ✓)
    ↓
PostgreSQL Database
    ↓
✓ Tables exist!
✓ Policies configured!
✓ Users can create accounts!
```

---

## How To Execute

### EASIEST WAY: Copy & Paste

1. **Go to Supabase Dashboard**
   ```
   https://app.supabase.com
   → Select Your Project
   → Click "SQL Editor" (left menu)
   ```

2. **Create First Query**
   ```
   Click: "+ New Query"
   ```

3. **Copy First Script**
   ```
   Open: /scripts/001_supabase_initial_setup.sql
   Copy ALL content
   Paste into Supabase editor
   Click: Run button
   ```

4. **Create Second Query**
   ```
   Click: "+ New Query"
   ```

5. **Copy Second Script**
   ```
   Open: /scripts/002_supabase_rls_policies.sql
   Copy ALL content
   Paste into Supabase editor
   Click: Run button
   ```

6. **Verify**
   ```
   Go to: Supabase → Database → Tables
   You should see 11 tables now ✓
   ```

---

## Alternative: Terminal

If you have `psql` installed:

```bash
# Make script executable
chmod +x scripts/setup-db.sh

# Run it
./scripts/setup-db.sh
```

---

## After Setup: Test It

```bash
# 1. Start your app
npm run dev

# 2. Go to signup page
http://localhost:3000/auth/signup

# 3. Create an account
Fill form → Click "Create Account"

# 4. Should see dashboard with $10,000 demo account
```

---

## Checking Status

### In Supabase Console
1. Go to: Dashboard → Database → Tables
2. Count the tables - should be 11

### With Terminal
```bash
# List all tables
psql "$POSTGRES_URL" -c "\dt public.*"

# Count users
psql "$POSTGRES_URL" -c "SELECT COUNT(*) FROM public.users;"
```

---

## Troubleshooting

| Error | Cause | Solution |
|-------|-------|----------|
| "Table already exists" | First script already ran | That's fine! It's idempotent |
| "Permission denied" | Wrong auth key used | Check env vars in settings |
| "Could not find table" | Scripts didn't run | Run scripts again |
| "RLS policy creation failed" | First script incomplete | Wait 30 sec then run 2nd script |

---

## File Locations

```
/vercel/share/v0-project/
├── scripts/
│   ├── 001_supabase_initial_setup.sql     ← Copy & run first
│   ├── 002_supabase_rls_policies.sql      ← Copy & run second
│   ├── setup-db.sh                        ← Terminal option
│   └── run-supabase-setup.mjs             ← Node.js option
└── docs/
    ├── QUICK_FIX.md                       ← You are here
    ├── DATABASE_FIX_INSTRUCTIONS.md       ← Detailed guide
    └── DATABASE_RELATIONSHIPS.md          ← Architecture
```

---

## Time Estimate

- **Copy/paste method: 5-10 minutes**
- **Terminal method: 2-3 minutes**

---

## Next: Full Integration

After database setup, the flow works like this:

1. User fills signup form
2. API creates Supabase Auth user
3. API creates user record in `public.users` table
4. API creates demo account with $10,000
5. User is logged in
6. Dashboard loads with trading interface
7. All trading data stored in Supabase

**Everything is now connected!** ✓

---

**Status: Ready to execute! Choose your method above and follow the steps.**
