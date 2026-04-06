# Supabase Database Migration Plan

## Quick Summary

Your app needs to migrate from **localStorage** to a real database. **Supabase** is the best choice:

- PostgreSQL database (production-ready)
- Built-in authentication  
- Row Level Security (RLS) for user isolation
- Free tier covers <1,000 users
- Easy setup: 15 minutes total

---

## Step 1: Create Supabase Project (2 min)

1. Go to https://supabase.com
2. Click "Start your project" → Sign up (free)
3. Create new project:
   - Project name: `bittrading` (or similar)
   - Password: (save this)
   - Region: Choose closest to your users
4. Wait for project to initialize (~1 min)

---

## Step 2: Connect in v0 (2 min)

1. In v0, click the **Connect** button in sidebar
2. Select **Supabase**
3. Enter your Supabase project URL and anon key
4. v0 automatically adds environment variables

**Where to find these:**
- Project URL: Supabase Dashboard → Settings → API
- Anon Key: Same location under "Project API keys"

---

## Step 3: Create Database Tables (5 min)

Run this SQL in Supabase SQL Editor:

```sql
-- Users table (your user credentials)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  phone VARCHAR(20),
  login_password VARCHAR(255) NOT NULL,
  funds_password VARCHAR(255),
  is_demo BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Trading accounts (balances)
CREATE TABLE trading_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  live_balance DECIMAL(20, 2) DEFAULT 0,
  demo_balance DECIMAL(20, 2) DEFAULT 10000,
  total_trades INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Trades history
CREATE TABLE trades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  pair VARCHAR(20) NOT NULL,
  market VARCHAR(50),
  direction VARCHAR(4) NOT NULL, -- 'up' or 'down'
  amount DECIMAL(20, 2) NOT NULL,
  duration INTEGER NOT NULL, -- 60, 90, 120, 180 seconds
  entry_price DECIMAL(20, 8) NOT NULL,
  exit_price DECIMAL(20, 8) NOT NULL,
  result VARCHAR(10) NOT NULL, -- 'win' or 'loss'
  profit DECIMAL(20, 2) NOT NULL,
  account_type VARCHAR(10) NOT NULL, -- 'live' or 'demo'
  created_at TIMESTAMP DEFAULT NOW()
);

-- Chat messages
CREATE TABLE chat_threads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user_name VARCHAR(200),
  user_email VARCHAR(255),
  unread_count INTEGER DEFAULT 0,
  last_message TEXT,
  last_timestamp TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id)
);

CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID NOT NULL REFERENCES chat_threads(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL, -- 'user', 'admin', 'support'
  content TEXT,
  image_url TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Withdrawals
CREATE TABLE withdrawals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount DECIMAL(20, 2) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'approved', 'rejected', 'completed'
  requested_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP
);

-- Deposits
CREATE TABLE deposits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount DECIMAL(20, 2) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'completed'
  created_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP
);

-- Admin trade controls
CREATE TABLE admin_trade_controls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  control_type VARCHAR(20) DEFAULT 'auto', -- 'auto', 'win', 'lose'
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE trading_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE withdrawals ENABLE ROW LEVEL SECURITY;
ALTER TABLE deposits ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_trade_controls ENABLE ROW LEVEL SECURITY;
```

---

## Step 4: Add Row Level Security (RLS) Policies

RLS ensures users can only see their own data. Add these policies in Supabase:

```sql
-- Users can only view their own data
CREATE POLICY "Users can view own data" ON users
  FOR SELECT USING (auth.uid()::text = id::text);

CREATE POLICY "Users can update own data" ON users
  FOR UPDATE USING (auth.uid()::text = id::text);

-- Trading accounts - users see only their own
CREATE POLICY "Users see own trading account" ON trading_accounts
  FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users update own trading account" ON trading_accounts
  FOR UPDATE USING (auth.uid()::text = user_id::text);

-- Trades - users see only their own
CREATE POLICY "Users see own trades" ON trades
  FOR SELECT USING (auth.uid()::text = user_id::text);

-- Chat - users see only their own threads
CREATE POLICY "Users see own chat threads" ON chat_threads
  FOR SELECT USING (auth.uid()::text = user_id::text);

-- Withdrawals & Deposits - users see only their own
CREATE POLICY "Users see own withdrawals" ON withdrawals
  FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users see own deposits" ON deposits
  FOR SELECT USING (auth.uid()::text = user_id::text);
```

---

## Step 5: Update Your Code

### Replace localStorage with Supabase Calls

**Before (localStorage):**
```typescript
const users = JSON.parse(localStorage.getItem('bittrading_users_db') || '[]');
```

**After (Supabase):**
```typescript
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const { data: users, error } = await supabase
  .from('users')
  .select('*');
```

---

## Step 6: Create API Routes

Create `/app/api/` routes to handle database operations:

```
/app/api/
  ├── auth/
  │   ├── signup/route.ts
  │   ├── signin/route.ts
  │   └── logout/route.ts
  ├── users/
  │   ├── route.ts (GET current user)
  │   └── [id]/route.ts (GET/UPDATE user)
  ├── trades/
  │   ├── route.ts (POST new trade, GET trade history)
  │   └── [id]/route.ts (GET/UPDATE trade)
  ├── accounts/
  │   └── route.ts (GET/UPDATE balance)
  └── chat/
      ├── route.ts (POST message, GET threads)
      └── [userId]/route.ts (GET user's thread)
```

---

## Step 7: Seed Initial Data

Export your current localStorage data and import into Supabase:

1. Export data from browser console:
```javascript
// In browser console
const users = JSON.parse(localStorage.getItem('bittrading_users_db'));
console.log(JSON.stringify(users, null, 2));
```

2. Insert into Supabase (via SQL editor or API)

---

## Security Checklist

- [ ] Row Level Security (RLS) enabled on all tables
- [ ] Parameterized queries used everywhere
- [ ] Input validation on all endpoints
- [ ] API keys never hardcoded (use env vars)
- [ ] Passwords hashed with bcrypt before storage
- [ ] CORS configured for your domain
- [ ] Rate limiting on auth endpoints

---

## Files to Update

1. **lib/admin-store.ts** → Replace localStorage calls with Supabase
2. **lib/trading-store.ts** → Same as above
3. **app/auth/signin/page.tsx** → Use Supabase auth
4. **app/auth/signup/page.tsx** → Use Supabase auth
5. **app/admin/** → Connect to database
6. **app/dashboard/** → Query trades, balances from DB

---

## Testing Checklist

- [ ] User signup/login works
- [ ] Demo trading works with DB
- [ ] Live balance tracking works
- [ ] Trade history displays correctly
- [ ] Admin can see all users
- [ ] Chat messages save & retrieve
- [ ] Withdrawals processed
- [ ] Data persists after refresh

---

## Deployment Notes

1. Add Supabase env vars to Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (for admin operations)

2. Deploy to Vercel
3. Test in production environment

---

## Need Help?

- **Supabase Docs:** https://supabase.com/docs
- **API Examples:** https://supabase.com/docs/guides/api
- **Auth Setup:** https://supabase.com/docs/guides/auth

Would you like me to start implementing the database integration? I can:
1. Create the API routes
2. Update the store files to use Supabase
3. Set up authentication
4. Migrate localStorage data
