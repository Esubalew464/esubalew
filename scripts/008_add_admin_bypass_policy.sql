-- Add admin bypass policy for trading_accounts INSERT
-- This allows the service role (admin API) to create trading accounts while users still use RLS
CREATE POLICY "Allow service role to manage trading accounts" ON public.trading_accounts
  FOR ALL 
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');
