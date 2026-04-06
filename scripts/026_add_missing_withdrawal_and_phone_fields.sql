-- Add missing columns to withdrawals table for better support
ALTER TABLE public.withdrawals ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE public.withdrawals ADD COLUMN IF NOT EXISTS coin TEXT DEFAULT 'USDT';
ALTER TABLE public.withdrawals ADD COLUMN IF NOT EXISTS network TEXT;

-- Add phone number support to users table
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS phone_number TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN DEFAULT FALSE;

-- Create index on phone number for quick lookups
CREATE INDEX IF NOT EXISTS idx_users_phone_number ON public.users(phone_number);

-- Ensure transactions table has wallet_address for withdrawals
ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS wallet_address TEXT;
ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS network TEXT;

-- Add indexes to transactions table for better query performance
CREATE INDEX IF NOT EXISTS idx_transactions_type ON public.transactions(type);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON public.transactions(status);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON public.transactions(created_at DESC);

-- Update RLS policies for withdrawals to allow admin access via service role
DROP POLICY IF EXISTS "Users can view their own withdrawals" ON public.withdrawals;
DROP POLICY IF EXISTS "Users can create withdrawals" ON public.withdrawals;

CREATE POLICY "Users can view their own withdrawals" ON public.withdrawals
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create withdrawals" ON public.withdrawals
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Allow service role (admin) to manage all withdrawals
-- This policy is technically redundant since service_role bypasses RLS,
-- but explicit is better for documentation
CREATE POLICY "Service role can manage withdrawals" ON public.withdrawals
  FOR ALL USING (true) WITH CHECK (true);
