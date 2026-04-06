-- ============================================================================
-- FIX: Add admin bypass policy to transactions table
-- ============================================================================

-- First, check if RLS is enabled
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Add a policy that allows admin/service role to insert transactions
-- The service role key bypasses RLS automatically, so we use BYPASS RLS
-- but we still need to ensure the policy exists for regular users

-- Drop the old restrictive policy and replace it
DROP POLICY IF EXISTS "Users can insert own transactions" ON public.transactions;

-- Create a new policy that allows users to insert their own transactions
CREATE POLICY "Users can insert own transactions" ON public.transactions
  FOR INSERT WITH CHECK (
    auth.uid() = user_id 
    OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND is_admin = TRUE)
  );

-- Also add admin bypass for updates (in case needed)
DROP POLICY IF EXISTS "Users can update own transactions" ON public.transactions;
CREATE POLICY "Users can update transactions" ON public.transactions
  FOR UPDATE USING (
    auth.uid() = user_id 
    OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND is_admin = TRUE)
  );

-- Also add policy for transactions insert with admin check
CREATE POLICY "Admin can insert transactions for any user" ON public.transactions
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND is_admin = TRUE)
  );

COMMENT ON POLICY "Users can insert own transactions" ON public.transactions IS 'Users can insert transactions for themselves, or admins can insert for anyone';
COMMENT ON POLICY "Admin can insert transactions for any user" ON public.transactions IS 'Service role bypasses this anyway, but maintains intent';
