-- Fix: Disable RLS on user_trade_control table
-- This table is admin-only (written/read exclusively via service role key in admin API routes).
-- The original RLS policy (auth.uid() = user_id) was silently blocking admin upserts
-- for other users, causing trade control changes to never persist to the database.
ALTER TABLE public.user_trade_control DISABLE ROW LEVEL SECURITY;
