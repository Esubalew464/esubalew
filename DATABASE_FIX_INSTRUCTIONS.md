# COMPLETE DATABASE SETUP - STEP BY STEP

## What You See Right Now
You're getting this error:
```
Failed to create user profile: Could not find the table 'public.users' in the schema cache
```

**Reason:** The database tables haven't been created yet in your Supabase project.

---

## Fix: Execute SQL Scripts (2 Minutes)

### **Option A: Manual Setup (Recommended for beginners)**

#### Step 1: Go to Supabase SQL Editor
1. Open your Supabase project: https://app.supabase.com
2. Click **SQL Editor** (left sidebar)
3. Click **+ New Query**

#### Step 2: Copy & Paste First Script
1. Open `/scripts/001_supabase_initial_setup.sql`
2. Copy ALL the content
3. Paste it into Supabase SQL Editor
4. Click **Run** button (or Cmd+Enter)
5. Wait for it to complete (should show "Success")
6. Check **Database → Tables** - you should see 11 new tables:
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

#### Step 3: Copy & Paste Second Script
1. Click **+ New Query** again
2. Open `/scripts/002_supabase_rls_policies.sql`
3. Copy ALL the content
4. Paste into the new query
5. Click **Run**
6. Wait for it to complete

#### Step 4: Verify Success
- Go to **Database → Tables**
- You should see all 11 tables listed
- Go to **Database → Policies** 
- You should see multiple RLS policies

**Done!** Your database is now set up.

---

### **Option B: Terminal Setup (Advanced)**

If you have `psql` installed:

```bash
# Run this from your project root
chmod +x scripts/setup-db.sh
./scripts/setup-db.sh
```

Or manually:
```bash
# Script 1
psql "$POSTGRES_URL" -f scripts/001_supabase_initial_setup.sql

# Script 2
psql "$POSTGRES_URL" -f scripts/002_supabase_rls_policies.sql
```

---

### **Option C: Node.js Setup**

```bash
node scripts/run-supabase-setup.mjs
```

---

## After Setup: Test It

1. Run your app:
   ```bash
   npm run dev
   ```

2. Go to: http://localhost:3000/auth/signup

3. Fill in the form and click **Create Account**

4. You should see:
   - ✓ User created successfully
   - ✓ Redirected to dashboard

---

## Troubleshooting

### Error: "Could not find table public.users"
- ❌ You haven't run Script 1 yet
- ✓ Go back to Step 2 above

### Error: "Permission denied"
- ❌ You might be using the anon key instead of service role key
- ✓ Verify your env vars are correct
- ✓ Check: `SUPABASE_SERVICE_ROLE_KEY` is set

### Error: "Table already exists"
- ✓ This is fine! Your database is already set up
- ✓ Try creating an account now

### Error: "RLS policy creation failed"
- ✓ Probably the first script didn't complete fully
- ✓ Re-run both scripts again

---

## What Each Script Does

**Script 1: `001_supabase_initial_setup.sql`**
- Creates 11 tables
- Creates 20+ indexes for fast queries
- Sets up trigger functions
- Enables Row Level Security

**Script 2: `002_supabase_rls_policies.sql`**
- Creates 30+ security policies
- Ensures users can only access their own data
- Grants admin permissions for admin users

---

## Files Location

- 📄 **001_supabase_initial_setup.sql** → `/scripts/001_supabase_initial_setup.sql`
- 📄 **002_supabase_rls_policies.sql** → `/scripts/002_supabase_rls_policies.sql`
- 🔧 **setup-db.sh** → `/scripts/setup-db.sh` (bash)
- 🔧 **run-supabase-setup.mjs** → `/scripts/run-supabase-setup.mjs` (Node.js)

---

## Next Steps After Database Setup

1. ✓ Create an account at http://localhost:3000/auth/signup
2. ✓ You should see demo trading account with $10,000
3. ✓ Try making a trade
4. ✓ Check admin dashboard: http://localhost:3000/admin

---

## Need Help?

Check the existing tables:
```bash
# In your terminal
psql "$POSTGRES_URL" -c "\dt public.*"
```

Count users in database:
```bash
psql "$POSTGRES_URL" -c "SELECT COUNT(*) FROM public.users;"
```

---

**Estimated time: 2-3 minutes**

**Status: Ready to execute!**
