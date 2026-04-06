# DATABASE ERROR - INSTANT FIX GUIDE

## What's Wrong?
```
❌ Failed to create user profile: Could not find the table 'public.users' in the schema cache
```

## Why?
The SQL migration scripts haven't been executed in Supabase yet. The database tables don't exist.

## How To Fix (Choose One)

---

## ✅ OPTION 1: Manual Copy & Paste (Easiest - 5 minutes)

### In Your Browser:

1. Go to: **https://app.supabase.com**
   - Select your project
   - Click **SQL Editor** (left sidebar)

2. **Create First Query:**
   - Click **+ New Query**
   - Copy all text from: `/scripts/001_supabase_initial_setup.sql`
   - Paste into editor
   - Click **Run** button
   - ✓ Wait for success

3. **Create Second Query:**
   - Click **+ New Query**
   - Copy all text from: `/scripts/002_supabase_rls_policies.sql`
   - Paste into editor
   - Click **Run** button
   - ✓ Wait for success

4. **Verify:**
   - Go to: Supabase → **Database** → **Tables**
   - You should see 11 tables

**Done!** Your database is set up. Now test:
- http://localhost:3000/auth/signup

---

## ✅ OPTION 2: Command Line (5 seconds execution, need terminal knowledge)

```bash
# Make script executable
chmod +x scripts/setup-db.sh

# Run it (connects via POSTGRES_URL env var)
./scripts/setup-db.sh
```

---

## ✅ OPTION 3: Node Script

```bash
node scripts/run-supabase-setup.mjs
```

---

## How to Know It Worked?

### Sign of Success:
1. Go to Supabase → Database → Tables
2. See 11 tables:
   - ✓ users
   - ✓ trading_accounts
   - ✓ trades
   - ✓ chat_threads
   - ✓ chat_messages
   - ✓ two_factor_auth
   - ✓ two_factor_codes
   - ✓ transactions
   - ✓ withdrawals
   - ✓ deposits
   - ✓ user_trade_control

### Test It:
1. Run: `npm run dev`
2. Go to: http://localhost:3000/auth/signup
3. Create account
4. Should work! ✓

---

## Still Have Error?

### Check 1: Did scripts finish?
- Go to Supabase SQL Editor
- Do you see "Queries completed successfully"?
- If NO: Re-run the scripts

### Check 2: Are tables created?
- Go to Supabase → Database → Tables
- Do you see 11 tables?
- If NO: Re-run Script 1

### Check 3: Refresh everything
```bash
# Stop dev server (Ctrl+C)
# Refresh browser
npm run dev
# Try signup again
```

---

## Documentation Files

For more detailed info, read:

| File | Purpose | Read Time |
|------|---------|-----------|
| **QUICK_FIX.md** | 5-min quick guide | 2 min |
| **SETUP_CHECKLIST_MASTER.md** | Step-by-step checklist | 5 min |
| **VISUAL_DATABASE_GUIDE.md** | Visual diagrams | 5 min |
| **DATABASE_FIX_INSTRUCTIONS.md** | Complete instructions | 10 min |
| **DATABASE_RELATIONSHIPS.md** | Technical architecture | 10 min |

**Recommended**: Start with **SETUP_CHECKLIST_MASTER.md**

---

## Quick Status

```
✓ Supabase Connected
✓ Environment Variables Set
✓ SQL Scripts Ready
✓ Documentation Complete
❌ Database Tables NOT created yet ← You are here
❌ RLS Policies NOT configured yet
```

---

## What Happens After Fix

```
BEFORE:                          AFTER:
User fills signup form           User fills signup form
         ↓                                ↓
API sends to Supabase     →      API sends to Supabase
         ↓                                ↓
Create auth user          →      Create auth user
         ↓                                ↓
Try to create user record →      Try to create user record
         ↓                                ↓
❌ ERROR: Table not found        ✓ User saved to database
                                        ↓
                                 ✓ Demo account created
                                        ↓
                                 ✓ User logged in
                                        ↓
                                 ✓ Dashboard loads
```

---

## TLDR (Too Long, Didn't Read)

1. Copy `/scripts/001_supabase_initial_setup.sql`
2. Paste in Supabase SQL Editor
3. Click Run
4. Copy `/scripts/002_supabase_rls_policies.sql`
5. Paste in new query
6. Click Run
7. Try signup again ✓

**Time: 5 minutes**

---

## Your Next Action

→ Open **SETUP_CHECKLIST_MASTER.md** and follow the steps

Or directly go to:
→ https://app.supabase.com → SQL Editor → + New Query

---

**You're very close! Just need to run 2 SQL scripts. You got this! 💪**
