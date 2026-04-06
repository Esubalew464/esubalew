# ✅ Supabase Database Setup Checklist

## 📋 PRE-SETUP CHECKLIST

Before executing the SQL scripts, verify you have:

```
☐ Supabase project created
☐ Project URL: https://app.supabase.com/[your-project]
☐ Environment variables set in Settings → Vars:
  ☐ NEXT_PUBLIC_SUPABASE_URL
  ☐ NEXT_PUBLIC_SUPABASE_ANON_KEY
  ☐ SUPABASE_SERVICE_ROLE_KEY
  ☐ SUPABASE_JWT_SECRET
  ☐ POSTGRES_URL
☐ SQL scripts present in /scripts/:
  ☐ 001_supabase_initial_setup.sql
  ☐ 002_supabase_rls_policies.sql
☐ Documentation files available:
  ☐ SUPABASE_QUICK_START.md
  ☐ SUPABASE_SETUP_STEPS.md
  ☐ SUPABASE_DATABASE_SETUP.md
  ☐ DATABASE_RELATIONSHIPS.md
  ☐ README_SUPABASE_SETUP.md
```

---

## 🚀 SETUP EXECUTION CHECKLIST

### Phase 1: Create Tables (5 minutes)

```
☐ Go to: https://app.supabase.com
☐ Login to your account
☐ Select your project
☐ Click: SQL Editor (left sidebar)
☐ Click: New Query (top right)
☐ Open file: /scripts/001_supabase_initial_setup.sql
☐ Copy ALL content from the file
☐ Paste into SQL Editor
☐ Click: RUN button
☐ Wait for completion
☐ Verify success message appears
```

**Expected Result:**
```
Query executed successfully
```

### Phase 2: Configure Security (3 minutes)

```
☐ Click: New Query (top right)
☐ Open file: /scripts/002_supabase_rls_policies.sql
☐ Copy ALL content from the file
☐ Paste into SQL Editor
☐ Click: RUN button
☐ Wait for completion
☐ Verify success message appears
```

**Expected Result:**
```
Query executed successfully
```

### Phase 3: Verify Tables (5 minutes)

```
☐ Click: Database (left sidebar)
☐ Under SCHEMAS, expand: public
☐ Verify these 11 tables exist:
  ☐ users
  ☐ trading_accounts
  ☐ trades
  ☐ chat_threads
  ☐ chat_messages
  ☐ two_factor_auth
  ☐ two_factor_codes
  ☐ transactions
  ☐ withdrawals
  ☐ deposits
  ☐ user_trade_control
☐ Click each table to verify columns are created
```

**Expected Result:**
All 11 tables visible with correct columns

### Phase 4: Check Indexes (2 minutes)

```
☐ Go to: Database → Tables → Any Table
☐ Check that indexes are created:
  ☐ At least 20 indexes should exist
  ☐ They appear in the table's "Indexes" section
```

**Expected Result:**
20+ indexes visible in database

### Phase 5: Test Application (3 minutes)

```
☐ Open terminal in project directory
☐ Run: npm run dev
☐ Wait for server to start
☐ Open: http://localhost:3000
☐ Click: Sign Up
☐ Enter test credentials:
  ☐ Email: test@example.com
  ☐ Password: TestPassword123!
  ☐ Confirm Password: TestPassword123!
☐ Click: Sign Up button
☐ Wait for response
☐ Check for success message
☐ Verify no errors in console
```

**Expected Result:**
- No console errors
- Account created successfully
- Redirected to dashboard or login

### Phase 6: Verify Data in Database (2 minutes)

```
☐ Go back to Supabase Dashboard
☐ Click: Database → Tables
☐ Select: public.users
☐ Click: Data explorer
☐ Verify test user appears in the table:
  ☐ email field shows: test@example.com
  ☐ username field populated
  ☐ id field shows UUID
  ☐ created_at field shows timestamp
```

**Expected Result:**
Test user data visible in the users table

---

## ✅ POST-SETUP VERIFICATION

After completing all phases, verify:

```
☐ All 11 tables created successfully
☐ 20+ indexes created
☐ 30+ RLS policies configured
☐ Test user signed up successfully
☐ User data stored in database
☐ No error messages in console
☐ SQL scripts executed without errors
☐ Application runs without database errors
```

---

## 🆘 TROUBLESHOOTING CHECKLIST

If something goes wrong, check:

### "Connection Error" / "Can't Connect"
```
☐ Verify NEXT_PUBLIC_SUPABASE_URL in Settings → Vars
☐ Verify SUPABASE_SERVICE_ROLE_KEY in Settings → Vars
☐ Restart dev server: npm run dev
☐ Check internet connection
☐ Verify Supabase project is active (not paused)
☐ Check for typos in environment variables
```

### "Table Does Not Exist"
```
☐ Run SQL script 1 again (001_supabase_initial_setup.sql)
☐ Refresh Supabase dashboard (F5)
☐ Check for SQL errors in SQL Editor output
☐ Verify schema is "public" not "private"
☐ Try running script 1 a second time (CREATE IF EXISTS is safe)
```

### "Permission Denied" / "RLS" Error
```
☐ Run SQL script 2 again (002_supabase_rls_policies.sql)
☐ Verify you're authenticated in the application
☐ Check that SUPABASE_JWT_SECRET is set correctly
☐ Try logging out and logging back in
☐ Check RLS policies were created in SQL Editor
```

### "Auth Not Working"
```
☐ Verify SUPABASE_JWT_SECRET is set in env vars
☐ Verify NEXT_PUBLIC_SUPABASE_ANON_KEY is set
☐ Clear browser cookies and cache
☐ Check that auth.users table exists in Supabase
☐ Restart dev server
```

### Indexes Missing
```
☐ Check if indexes were created with script 1
☐ Run SQL script 1 again if needed
☐ Indexes appear in table → Indexes tab
☐ May take a few seconds to appear
```

---

## 📞 QUICK REFERENCE

### Important Links
```
Supabase Dashboard:  https://app.supabase.com
SQL Editor:          https://app.supabase.com → SQL Editor
Database Tab:        https://app.supabase.com → Database
Your Project:        https://app.supabase.com/projects/[project-id]
```

### Database URLs
```
Main schema:    public
Tables:         11 total
Indexes:        20+ for performance
Policies:       30+ for security
```

### SQL Scripts
```
Location: /vercel/share/v0-project/scripts/
Step 1:   001_supabase_initial_setup.sql
Step 2:   002_supabase_rls_policies.sql
```

### Environment Variables
```
NEXT_PUBLIC_SUPABASE_URL         = [Your Project URL]
SUPABASE_SERVICE_ROLE_KEY        = [Service Role Key]
SUPABASE_JWT_SECRET              = [JWT Secret]
POSTGRES_URL                     = [Connection String]
NEXT_PUBLIC_SUPABASE_ANON_KEY    = [Anon Key]
```

---

## 📊 PROGRESS TRACKING

Use this to track your setup progress:

```
Phase 1: Create Tables
  ☐ SQL script 1 copied
  ☐ SQL script 1 pasted
  ☐ SQL script 1 executed
  ☐ Success message received
  Status: ____________

Phase 2: Configure Security
  ☐ SQL script 2 copied
  ☐ SQL script 2 pasted
  ☐ SQL script 2 executed
  ☐ Success message received
  Status: ____________

Phase 3: Verify Tables
  ☐ All 11 tables visible
  ☐ Columns verified
  ☐ Indexes present
  Status: ____________

Phase 4: Test Application
  ☐ Dev server running
  ☐ Sign up works
  ☐ No console errors
  Status: ____________

Phase 5: Verify Data
  ☐ Test user in database
  ☐ Data correct format
  ☐ Timestamps present
  Status: ____________

OVERALL STATUS: ____________
```

---

## 🎯 SUCCESS CRITERIA

Setup is complete when ALL of these are true:

```
✓ Both SQL scripts executed successfully
✓ All 11 tables present in public schema
✓ All 20+ indexes created
✓ All 30+ RLS policies configured
✓ Test user created via signup
✓ User data visible in database
✓ Application runs without errors
✓ No database connection errors
✓ No auth/permission errors
✓ Tables contain correct data
```

---

## 🎉 COMPLETE!

When all checkboxes are checked, your setup is complete!

Next steps:
1. Deploy application (optional)
2. Create admin accounts
3. Set up payment processing (if needed)
4. Configure backups in Supabase
5. Monitor database performance

---

## 📝 NOTES

Use this section to track any issues or notes:

```
Issue 1: ___________________________________
Solution: ___________________________________

Issue 2: ___________________________________
Solution: ___________________________________

Issue 3: ___________________________________
Solution: ___________________________________

General Notes:
___________________________________
___________________________________
___________________________________
```

---

## ✨ YOU'RE ALL SET!

Print this checklist and check off items as you complete them.

**Estimated Total Time: 15-20 minutes**

**Start with:** SUPABASE_QUICK_START.md
