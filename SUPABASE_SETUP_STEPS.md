# STEP-BY-STEP: Connect Supabase Database

## ✅ Current Status
- ✓ Supabase is connected to your project
- ✓ All environment variables are set
- ⏳ Database tables need to be created
- ⏳ RLS policies need to be configured

---

## 📋 STEP 1: Create Database Tables

### What you'll do:
Execute the SQL script that creates all database tables.

### How to do it:

1. **Go to Supabase Dashboard:**
   - Visit: https://app.supabase.com
   - Log in to your account
   - Click your project

2. **Open SQL Editor:**
   - In the left sidebar, click **SQL Editor**
   - Click the **New Query** button (top right)

3. **Copy the SQL Script:**
   - Open this file: `/scripts/001_supabase_initial_setup.sql`
   - Copy ALL the content

4. **Paste and Execute:**
   - Paste the SQL into the query editor
   - Click the **RUN** button
   - Wait for the query to complete

5. **Expected Result:**
   ```
   Query executed successfully
   ```

### ✓ When completed:
You'll have 11 tables created:
- users
- trading_accounts
- trades
- chat_threads
- chat_messages
- two_factor_auth
- two_factor_codes
- transactions
- withdrawals
- deposits
- user_trade_control

---

## 📋 STEP 2: Configure Row Level Security (RLS)

### What you'll do:
Set up security policies so users can only access their own data.

### How to do it:

1. **In SQL Editor:**
   - Click **New Query** button

2. **Copy the RLS Script:**
   - Open this file: `/scripts/002_supabase_rls_policies.sql`
   - Copy ALL the content

3. **Paste and Execute:**
   - Paste into the query editor
   - Click **RUN**
   - Wait for completion

4. **Expected Result:**
   ```
   Query executed successfully
   ```

### ✓ When completed:
All RLS policies are configured. Users can only see their own:
- Profile data
- Trading accounts
- Trades
- Transactions
- Withdrawals
- Deposits
- 2FA settings

---

## 📋 STEP 3: Verify Tables Were Created

### What you'll do:
Confirm all tables exist in your database.

### How to do it:

1. **In Supabase Dashboard:**
   - Click **Database** in left sidebar
   - Under **Schemas**, click **public**

2. **You should see:**
   - users
   - trading_accounts
   - trades
   - chat_threads
   - chat_messages
   - two_factor_auth
   - two_factor_codes
   - transactions
   - withdrawals
   - deposits
   - user_trade_control

3. **Click each table to verify columns:**
   - Click table name to expand
   - Check the columns are there

### ✓ When verified:
All tables exist with correct structure.

---

## 📋 STEP 4: Test the Connection

### What you'll do:
Verify the application can connect to the database.

### How to do it:

1. **In your terminal, run:**
   ```bash
   npm run dev
   ```

2. **Open your app:**
   - Go to: http://localhost:3000

3. **Try these actions:**
   - Click "Sign Up"
   - Create a test account
   - Verify no errors appear

4. **Check for errors:**
   - If you see database connection errors, check:
     - Environment variables are set (Settings → Vars)
     - Supabase service role key is correct
     - SQL scripts executed without errors

### ✓ When working:
You can sign up and see user data in database.

---

## 📋 STEP 5: Optional - Enable Real-time

### What you'll do:
Enable real-time database subscriptions (for live trades, chat, etc).

### How to do it:

1. **In Supabase Dashboard:**
   - Click **Database** → **Tables**

2. **For each table, enable real-time:**
   - Click the table (e.g., `trades`)
   - Click **Replication** (top right)
   - Click the toggle to enable

3. **Enable for these tables:**
   - trades
   - chat_messages
   - trading_accounts
   - transactions

### ✓ When enabled:
Real-time updates work in the app.

---

## 🔍 Quick Status Check

After completing all steps, run this test:

```sql
-- In SQL Editor, run this query:
SELECT 
  (SELECT COUNT(*) FROM information_schema.tables 
   WHERE table_schema = 'public') as total_tables,
  (SELECT COUNT(*) FROM information_schema.schemata 
   WHERE schema_name = 'public') as public_schema_exists;
```

**Expected Result:**
```
total_tables | public_schema_exists
    11       |        1
```

---

## ✅ Setup Complete!

When all steps are done:
- ✓ Supabase database connected
- ✓ All tables created
- ✓ RLS policies configured
- ✓ Real-time enabled (optional)
- ✓ Application working

### You're ready to:
1. Sign up users
2. Create trading accounts
3. Execute trades
4. Manage deposits/withdrawals
5. Use chat support
6. Manage 2FA

---

## 🆘 Common Issues

### "Error: relation 'users' does not exist"
- Run Step 1 (create tables) again
- Check for error messages in SQL editor

### "Permission denied" errors
- Run Step 2 (RLS policies) again
- Make sure using service role key, not anon key

### "Cannot connect to database"
- Verify env vars in Settings → Vars
- Check SUPABASE_SERVICE_ROLE_KEY is correct
- Restart dev server

### "Already exists" errors (when running SQL)
- This is normal! The `IF NOT EXISTS` prevents issues
- Errors are safe to ignore

---

## 📚 Additional Resources

- SQL Schema: `/scripts/001_supabase_initial_setup.sql`
- RLS Policies: `/scripts/002_supabase_rls_policies.sql`
- Setup Guide: `/SUPABASE_SETUP_COMPLETE.md`
- Environment Vars: Check Settings → Vars

---

**Total Time Expected:** 10-15 minutes
**Difficulty Level:** Easy (copy & paste SQL)
