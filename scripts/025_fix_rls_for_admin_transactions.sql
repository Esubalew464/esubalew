-- Allow service role (admin) to create transactions without RLS restrictions
-- This is needed for the balance control API to create transactions on behalf of users

-- First, ensure RLS is enabled on transactions table
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Drop existing transaction policies to recreate them
DROP POLICY IF EXISTS "Users can view their own transactions" ON public.transactions;
DROP POLICY IF EXISTS "Users can create transactions" ON public.transactions;
DROP POLICY IF EXISTS "Users can update own transactions" ON public.transactions;
DROP POLICY IF EXISTS "Service role can manage all transactions" ON public.transactions;

-- Recreate policies with admin bypass

-- Users can view their own transactions
CREATE POLICY "Users can view their own transactions" ON public.transactions
  FOR SELECT USING (auth.uid() = user_id);

-- Users can create transactions
CREATE POLICY "Users can create transactions" ON public.transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own transactions  
CREATE POLICY "Users can update own transactions" ON public.transactions
  FOR UPDATE USING (auth.uid() = user_id);

-- Allow admin operations via service role
-- Service role bypasses RLS entirely, so we don't need explicit policies
-- But we create this for clarity - it's optional since service role ignores RLS
CREATE POLICY "Service role can manage all transactions" ON public.transactions
  FOR ALL USING (true)
  WITH CHECK (true);

-- Ensure indexes exist for performance
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON public.transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_account_id ON public.transactions(account_id);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON public.transactions(status);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON public.transactions(type);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON public.transactions(created_at DESC);
