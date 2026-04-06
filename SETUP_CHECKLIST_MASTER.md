# DATABASE SETUP CHECKLIST

## Problem
```
❌ Error: Could not find table 'public.users' in schema cache
```

## Solution Checklist

### ☐ STEP 1: Access Supabase
- [ ] Open https://app.supabase.com
- [ ] Sign in with your credentials
- [ ] Select your project
- [ ] Click **SQL Editor** (left sidebar)
- [ ] Click **+ New Query**

### ☐ STEP 2: Run First SQL Script
- [ ] Open file: `/scripts/001_supabase_initial_setup.sql`
- [ ] Select ALL content (Ctrl+A or Cmd+A)
- [ ] Copy it (Ctrl+C or Cmd+C)
- [ ] Paste into Supabase query editor
- [ ] Click **Run** button (or Ctrl+Enter / Cmd+Enter)
- [ ] Wait for success message (should take 5-10 seconds)
- [ ] You should see: ✓ Queries completed successfully

### ☐ STEP 3: Run Second SQL Script
- [ ] Click **+ New Query** (create new query)
- [ ] Open file: `/scripts/002_supabase_rls_policies.sql`
- [ ] Select ALL content
- [ ] Copy it
- [ ] Paste into new query editor
- [ ] Click **Run** button
- [ ] Wait for success message
- [ ] You should see: ✓ Queries completed successfully

### ☐ STEP 4: Verify Database Created
- [ ] Go to Supabase: **Database** → **Tables** (left sidebar)
- [ ] Count the tables - you should see **11 tables**:
  - [ ] users
  - [ ] trading_accounts
  - [ ] trades
  - [ ] chat_threads
  - [ ] chat_messages
  - [ ] two_factor_auth
  - [ ] two_factor_codes
  - [ ] transactions
  - [ ] withdrawals
  - [ ] deposits
  - [ ] user_trade_control

### ☐ STEP 5: Verify Policies Created
- [ ] Go to Supabase: **Database** → **Policies** (left sidebar)
- [ ] You should see multiple policies (20+)
- [ ] Examples: "Users can view own profile", "Users can view own trades", etc.

### ☐ STEP 6: Test Your App
- [ ] Start dev server: `npm run dev`
- [ ] Go to: http://localhost:3000/auth/signup
- [ ] Fill in the form:
  - [ ] First Name: (any name)
  - [ ] Last Name: (any name)
  - [ ] Email: (any email)
  - [ ] Phone: (any phone)
  - [ ] Password: (any password, 8+ chars)
  - [ ] Confirm Password: (same password)
- [ ] Click **Create Account** button
- [ ] Expected result: ✓ Account created, redirected to dashboard

### ☐ STEP 7: Verify Account Created
- [ ] You should see dashboard
- [ ] You should see $10,000 in demo account balance
- [ ] Navigation menu should work
- [ ] Click "Home" and verify it loads

---

## Troubleshooting

### ❌ Error: "Table already exists"
- **This is NORMAL!** (IF you can continue without error)
- **What it means:** The table was already created
- **Solution:** This is fine - your database is set up ✓

### ❌ Error: "ERROR: relation does not exist"
- **What it means:** A table was missing when creating another table
- **Solution:** 
  - [ ] Make sure you ran Script 1 completely
  - [ ] Run Script 1 again
  - [ ] Wait 30 seconds
  - [ ] Run Script 2

### ❌ Error: "Permission denied"
- **What it means:** Wrong credentials or permissions
- **Solution:**
  - [ ] Check env variables in project settings
  - [ ] Verify SUPABASE_SERVICE_ROLE_KEY is set
  - [ ] Try running script with different key

### ❌ Still seeing signup error
- **What it means:** Something still not working
- **Solution:**
  - [ ] Go to Supabase → Database → Tables
  - [ ] Do you see the "users" table? 
    - [ ] If YES: Refresh your browser, restart dev server
    - [ ] If NO: Re-run Script 1 again

---

## If Everything Worked ✓

Congratulations! Your database is now fully connected.

### What You Can Now Do:
- ✓ Create user accounts
- ✓ Make trades
- ✓ Deposit and withdraw
- ✓ Use chat support
- ✓ Enable 2FA
- ✓ Access admin dashboard

### Quick Links:
- User Signup: http://localhost:3000/auth/signup
- User Login: http://localhost:3000/auth/signin
- Dashboard: http://localhost:3000/dashboard/home
- Admin: http://localhost:3000/admin (requires admin flag)

---

## File Reference

| File | Purpose |
|------|---------|
| `001_supabase_initial_setup.sql` | Creates 11 tables |
| `002_supabase_rls_policies.sql` | Creates security rules |
| `QUICK_FIX.md` | 5-minute quick fix |
| `DATABASE_FIX_INSTRUCTIONS.md` | Detailed instructions |
| `VISUAL_DATABASE_GUIDE.md` | Visual step-by-step |
| `SETUP_CHECKLIST.md` | This file ✓ |

---

## Status Summary

| Component | Status |
|-----------|--------|
| Supabase Connected | ✓ |
| Env Variables Set | ✓ |
| SQL Scripts Ready | ✓ |
| Documentation | ✓ |
| Database Tables | **← Need to create** |
| RLS Policies | **← Need to create** |

**Next Action:** Follow Steps 1-3 above to create tables and policies.

---

**Estimated Time to Complete: 10-15 minutes**

**Difficulty: Very Easy (just copy & paste)**

---

*After completing all steps, your Supabase database will be fully operational!*
