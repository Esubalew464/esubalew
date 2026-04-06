-- Drop existing restrictive policies on trading_accounts that block admin operations
DROP POLICY IF EXISTS "Users can insert their own trading accounts" ON public.trading_accounts;
DROP POLICY IF EXISTS "Users can update their own trading accounts" ON public.trading_accounts;
DROP POLICY IF EXISTS "Users can delete their own trading accounts" ON public.trading_accounts;

-- Add new policies that allow both user operations AND admin operations via service role

-- SELECT: Users can view their own, admins can view all
CREATE POLICY "trading_accounts_select_own_or_admin" ON public.trading_accounts
  FOR SELECT USING (
    auth.uid() = user_id 
    OR current_user = 'authenticated' AND current_setting('request.jwt.claims')::jsonb->>'is_admin' = 'true'
  );

-- INSERT: Users can insert their own, admins (service role) can insert any
CREATE POLICY "trading_accounts_insert_own_or_admin" ON public.trading_accounts
  FOR INSERT WITH CHECK (
    auth.uid() = user_id 
    OR auth.uid() IS NULL  -- Allow service role (admin API) to bypass
  );

-- UPDATE: Users can update their own, admins (service role) can update any
CREATE POLICY "trading_accounts_update_own_or_admin" ON public.trading_accounts
  FOR UPDATE USING (
    auth.uid() = user_id 
    OR auth.uid() IS NULL  -- Allow service role (admin API) to bypass
  );

-- DELETE: Users can delete their own, admins (service role) can delete any
CREATE POLICY "trading_accounts_delete_own_or_admin" ON public.trading_accounts
  FOR DELETE USING (
    auth.uid() = user_id 
    OR auth.uid() IS NULL  -- Allow service role (admin API) to bypass
  );
