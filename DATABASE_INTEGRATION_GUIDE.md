# Database Integration Guide

## Overview
Your app currently uses localStorage (browser storage) which is cleared when the browser cache is cleared. For permanent data storage, you need a real database.

## Database Options for Your Project

### Option 1: Supabase (Recommended - Easiest)
**Best for:** Rapid development, PostgreSQL database with built-in auth

**Setup:**
1. Go to https://supabase.com and create a free account
2. Create a new project
3. In v0, click the "Connect" button in the sidebar
4. Select "Supabase" and follow the integration prompts
5. v0 will automatically add environment variables and examples

**Pros:**
- PostgreSQL database included
- Built-in authentication
- Real-time capabilities
- Free tier generous for development
- Easy to set up

**Cons:**
- Vendor lock-in
- Requires account on another platform

### Option 2: Neon (PostgreSQL Serverless)
**Best for:** PostgreSQL lovers, serverless scaling

**Setup:**
1. Go to https://neon.tech
2. Create a project
3. Copy connection string
4. In v0, connect via "Neon" integration
5. Set up database schema with SQL migrations

**Pros:**
- Serverless PostgreSQL
- Auto-scaling
- Free tier available
- Branch/version control for databases

**Cons:**
- Requires SQL knowledge
- Less hand-holding than Supabase

### Option 3: AWS Aurora DSQL or PostgreSQL
**Best for:** Enterprise-scale applications

**Setup:**
1. Create AWS account
2. Set up Aurora cluster
3. Configure IAM authentication
4. Connect via v0 integration

**Pros:**
- Highly scalable
- Enterprise-grade reliability
- Pay-as-you-go pricing

**Cons:**
- More complex setup
- Can be expensive
- Requires AWS knowledge

## Recommended Migration Plan

### Step 1: Choose Database
We recommend **Supabase** for easiest setup:
- Go to https://supabase.com
- Create free account
- Create new project
- Get Project URL and anon/service role keys

### Step 2: Create Tables for Your Data
You'll need tables for:
- `users` - User accounts and credentials
- `accounts` - Trading accounts with balances
- `trades` - Completed trades
- `pending_trades` - Active trades with timers
- `withdrawals` - Withdrawal requests
- `deposits` - Deposit records

### Step 3: Update Your Code
Once connected, replace localStorage calls with database queries:

```typescript
// Before (localStorage):
const users = JSON.parse(localStorage.getItem('bittrading_users_db') || '[]');

// After (Supabase):
const { data: users, error } = await supabase
  .from('users')
  .select('*');
```

### Step 4: Migrate Existing Data
Export data from localStorage and import into database as seed data.

## Implementation Checklist

- [ ] Create database account (Supabase recommended)
- [ ] Create database schema (tables for users, trades, etc.)
- [ ] Connect v0 to database via integration
- [ ] Create API routes to interact with database
- [ ] Replace localStorage calls with database queries
- [ ] Test all functionality works
- [ ] Migrate any existing localStorage data
- [ ] Set up Row Level Security (RLS) for user data isolation
- [ ] Deploy to production

## Security Considerations

1. **Row Level Security (RLS):** Restrict users to only see their own data
2. **Parameterized Queries:** Prevent SQL injection
3. **API Rate Limiting:** Prevent abuse
4. **Input Validation:** Validate all user inputs
5. **Environment Variables:** Never hardcode credentials

## Next Steps

1. Choose a database (Supabase is easiest)
2. Create account and project
3. In v0 sidebar, click "Settings" > "Connect Database"
4. Select your database provider
5. Follow the integration prompts
6. Start writing API routes to use your database

The v0 integration will handle most of the setup automatically!
