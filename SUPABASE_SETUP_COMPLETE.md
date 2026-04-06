# Supabase Database Setup Guide

## Overview
This guide walks you through setting up the Supabase database for the trading platform. The database includes tables for users, trading accounts, trades, chat, 2FA, and more.

## Prerequisites
- ✓ Supabase project created and connected (already done)
- ✓ All environment variables set (check in Project Settings → Vars)
- Access to Supabase dashboard

## Environment Variables
Your project has these Supabase environment variables already set:
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Public anon key for client
- `SUPABASE_SERVICE_ROLE_KEY` - Secret key for server operations
- `SUPABASE_JWT_SECRET` - JWT secret for auth
- `POSTGRES_URL` - Full PostgreSQL connection string

## Setup Steps

### Step 1: Execute Database Schema (Manual - Recommended)

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Go to **SQL Editor** (left sidebar)
4. Click **New Query**
5. Copy and paste the entire SQL script from: `/scripts/001_supabase_initial_setup.sql`
6. Click **Run** button
7. Wait for completion (usually 10-30 seconds)

**Expected Output:**
```
Query executed successfully
```

### Step 2: Configure Row Level Security (RLS)

1. In SQL Editor, click **New Query**
2. Copy and paste the SQL script from: `/scripts/002_supabase_rls_policies.sql`
3. Click **Run**
4. Wait for completion

**This configures security policies so users can only access their own data.**

### Step 3: Verify Tables Were Created

1. Go to **Database** section in sidebar
2. Under **public schema**, you should see these tables:
   - `users` - User profiles and credentials
   - `trading_accounts` - Demo and live trading accounts
   - `trades` - Individual trade records
   - `chat_threads` - Support chat conversations
   - `chat_messages` - Chat messages
   - `two_factor_auth` - 2FA settings
   - `two_factor_codes` - 2FA verification codes
   - `transactions` - Transaction history
   - `withdrawals` - Withdrawal requests
   - `deposits` - Deposit records
   - `user_trade_control` - Trade control settings

### Step 4: Enable Real-time Subscriptions (Optional)

To enable real-time updates for trades and chat:

1. Go to **Database** → **Tables**
2. For each table you want real-time (e.g., `trades`, `chat_messages`):
   - Click the table name
   - Click **Replication** (top right)
   - Toggle **Enable** for real-time

## Database Structure

### Core Tables

#### 1. Users
Extends Supabase's built-in `auth.users` table
- `id` - UUID (primary key, links to auth.users)
- `username` - Unique username
- `fund_password` - Fund transfer password
- `email` - Optional email
- `phone` - Optional phone number
- `is_admin` - Admin flag

#### 2. Trading Accounts
Each user can have demo and live accounts
- `id` - UUID (primary key)
- `user_id` - Link to user
- `account_type` - 'demo' or 'live'
- `balance` - Current account balance
- `equity` - Current equity
- `profit_loss` - Total profit/loss

#### 3. Trades
Individual trade records
- `id` - UUID (primary key)
- `user_id` - Trade owner
- `account_id` - Which account
- `symbol` - Trade symbol (BTC, ETH, etc)
- `type` - 'buy' or 'sell'
- `entry_price`, `current_price` - Prices
- `quantity` - Amount traded
- `profit_loss` - Trade result
- `status` - 'open', 'closed', or 'pending'

#### 4. Chat
Support chat system
- `chat_threads` - Conversations between user and support
- `chat_messages` - Individual messages in threads

#### 5. 2FA (Two-Factor Authentication)
- `two_factor_auth` - 2FA status per user
- `two_factor_codes` - Temporary verification codes

#### 6. Financial Tables
- `transactions` - All financial transactions
- `withdrawals` - Withdrawal requests
- `deposits` - Deposit records

## Row Level Security (RLS)

RLS ensures users can only access their own data:

- Users can only see their own profile, accounts, and trades
- Users can only create records linked to themselves
- Admin functions are handled via API with service role key
- Chat can be viewed by all authenticated users

## Testing the Setup

### Test 1: Check Tables Exist
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;
```

### Test 2: Check Indexes
```sql
SELECT indexname 
FROM pg_indexes 
WHERE schemaname = 'public'
ORDER BY indexname;
```

### Test 3: Test RLS
Login as a user and try to query:
```javascript
// This should work (their own data)
const { data } = await supabase
  .from('trading_accounts')
  .select('*')
  .eq('user_id', currentUserId);

// This would fail at API level due to RLS
const { data } = await supabase
  .from('trading_accounts')
  .select('*')
  .eq('user_id', someOtherUserId);
```

## API Integration

The project already has API routes that use the database:

- `/api/auth/register` - Create new user
- `/api/auth/signin` - Login
- `/api/user/trades` - Get/create trades
- `/api/user/trading-accounts` - Get accounts
- `/api/user/withdrawals` - Manage withdrawals
- `/api/chat` - Chat functionality
- `/admin/*` - Admin dashboard operations

## Troubleshooting

### "Table already exists" error
This is normal if you've run the script before. The `CREATE TABLE IF NOT EXISTS` prevents errors.

### "Permission denied" error
Make sure you're using the **service role key** in scripts, not the anon key.

### RLS blocking your queries
If you get "row level security" errors:
1. Make sure you're authenticated in the client
2. Check that the RLS policies were created (Step 2)
3. Test with the service role key to bypass RLS

### Can't connect to database
1. Check env vars are set: `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`
2. Verify the keys in Supabase dashboard
3. Make sure your project is not in read-only mode

## Next Steps

1. ✓ Database tables created
2. ✓ RLS policies configured
3. → Test authentication flow with signup/login
4. → Create test trading accounts
5. → Test trading functionality
6. → Enable payment integration (if needed)

## Support

If you encounter issues:
1. Check the [Supabase Documentation](https://supabase.com/docs)
2. Review the SQL scripts in `/scripts/` folder
3. Check project logs in Supabase dashboard
4. Test queries in SQL Editor before running in production

## Important Notes

- **Never share your SUPABASE_SERVICE_ROLE_KEY** - Keep it in .env only
- **Test RLS policies** before going live
- **Enable backups** in Supabase dashboard (Project Settings)
- **Monitor table sizes** as they grow
- **Use indexes** for frequently queried columns (already created)
