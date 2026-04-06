## Fix Trade Control Persistence Issue

Your trade control settings reset after page refresh because they're stored in a file-based system that doesn't persist on Vercel's serverless platform.

### Solution: Use Supabase Database for Persistent Storage

**Step 1: Execute this SQL in Supabase SQL Editor**

Go to: https://supabase.com/dashboard → Your Project → SQL Editor → New Query

Copy and paste this SQL:

```sql
-- Create table for user trade control settings
CREATE TABLE IF NOT EXISTS user_trade_control (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  trade_mode TEXT NOT NULL DEFAULT 'auto' CHECK (trade_mode IN ('auto', 'win', 'lose')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add index for faster lookups
CREATE INDEX IF NOT EXISTS idx_user_trade_control_user_id ON user_trade_control(user_id);

-- Enable RLS
ALTER TABLE user_trade_control ENABLE ROW LEVEL SECURITY;

-- Allow admins to view and manage all
CREATE POLICY "Allow admin to manage trade control" ON user_trade_control
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.email = 'admin@bittrading.com'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.email = 'admin@bittrading.com'
    )
  );
```

Click **RUN**

**Step 2: That's it!**

The code has been updated to automatically use the database for trade control. Your settings will now persist permanently.

### How it works:
- When you set a user's trade mode to WIN/LOSE/AUTO, it saves to the database
- Page refreshes won't reset the settings
- Settings survive server restarts
- All trade control is persistent and reliable
