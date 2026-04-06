# QUICK FIX FOR DATABASE ERROR

## The Problem
```
Failed to create user profile: Could not find the table 'public.users' in the schema cache
```

## The Solution (5 minutes)

### Step 1: Open Supabase
Go to: https://app.supabase.com → Your Project → **SQL Editor**

### Step 2: Run First SQL Script
1. Click **+ New Query**
2. Copy the content from: `/scripts/001_supabase_initial_setup.sql`
3. Paste it
4. Click **Run** (Cmd+Enter or Ctrl+Enter)
5. Wait for ✓ Success

### Step 3: Run Second SQL Script
1. Click **+ New Query** 
2. Copy the content from: `/scripts/002_supabase_rls_policies.sql`
3. Paste it
4. Click **Run**
5. Wait for ✓ Success

### Step 4: Test
1. Go to: http://localhost:3000/auth/signup
2. Fill in the form
3. Click **Create Account**
4. Should work now! ✓

---

## If You Get Stuck

**Error: "Table already exists"** → That's fine, your database is set up ✓

**Error: "Permission denied"** → Check your environment variables are correct

**Still not working?** → 
1. Go to: Supabase → Database → Tables
2. Do you see 11 tables? If yes, database is set up correctly
3. If not, re-run both SQL scripts

---

## The Scripts Do This:

**Script 1 (001_supabase_initial_setup.sql):**
- ✓ Creates 11 tables (users, trades, accounts, etc.)
- ✓ Creates indexes
- ✓ Sets up security

**Script 2 (002_supabase_rls_policies.sql):**
- ✓ Creates security rules
- ✓ Grants permissions

---

## That's It!

After running both scripts, your database is fully set up and the signup will work.

**Estimated time: 5 minutes**

---

### For More Details
Read: `DATABASE_FIX_INSTRUCTIONS.md`
